import "server-only";
import { api } from "@/lib/api/server";
import type { OrderStatusValue } from "@/lib/api/types";
import {
  formatDate,
  formatDateTime,
  formatRef,
  toPersianDigits,
} from "@/lib/format";
import * as mock from "@/lib/mock";
import {
  checkStatusLabel,
  checks as mockChecks,
  portalInbox,
  quoteStatusLabel,
  quotes as mockQuotes,
  rebateStanding,
  warranties as mockWarranties,
} from "@/lib/mock-features";
import { read, readOptional } from "./source";

/* ------------------------------------------------------------------ کاتالوگ */

export interface CatalogCard {
  /** شناسهٔ عددی بک‌اند — چیزی که سفارش و استعلام با آن ثبت می‌شود. */
  id: number | null;
  sku: string;
  name: string;
  unit: string;
  price: number;
  listPrice: number;
  /**
   * وضعیت موجودی فقط وقتی پر می‌شود که واقعاً معلوم باشد.
   * ماژول Fulfillment بک‌اند هنوز مسیر HTTP ندارد، پس با دادهٔ واقعی این
   * فیلد خالی می‌ماند — به جای اینکه «موجود» حدس زده شود.
   */
  stock: "ok" | "warn" | "stop" | null;
  stockLabel: string | null;
  variants: number;
  quotaRemaining: number | null;
}

export interface CatalogPage {
  items: CatalogCard[];
  total: number;
  page: number;
  lastPage: number;
}

/** سهمیهٔ تمام‌شده تنها چیزی است که با API واقعاً دربارهٔ دسترس‌پذیری می‌دانیم. */
function availability(quotaRemaining: number | null): Pick<CatalogCard, "stock" | "stockLabel"> {
  return quotaRemaining === 0
    ? { stock: "stop", stockLabel: "سهمیهٔ این ماه تمام شد" }
    : { stock: null, stockLabel: null };
}

export async function catalogCards(query?: {
  q?: string;
  group?: string;
  payment_term?: string;
  page?: number;
}): Promise<CatalogPage> {
  const fallback: CatalogPage = {
    items: mock.products.map((p) => ({
      id: null,
      sku: p.sku,
      name: p.name,
      unit: p.unit,
      price: p.price,
      listPrice: p.price,
      stock: p.stock,
      stockLabel: p.stockLabel,
      variants: p.variants,
      quotaRemaining: null,
    })),
    total: mock.products.length,
    page: 1,
    lastPage: 1,
  };

  return read(async () => {
    const response = await api.portal.catalog.list(query);

    return {
      items: response.data.map((item) => ({
        id: item.id,
        sku: item.sku,
        name: item.name,
        unit: item.unit ?? "—",
        price: item.unit_price,
        listPrice: item.list_unit_price,
        variants: 1,
        quotaRemaining: item.quota_remaining,
        ...availability(item.quota_remaining),
      })),
      total: response.meta?.total ?? response.data.length,
      page: response.meta?.current_page ?? 1,
      lastPage: response.meta?.last_page ?? 1,
    };
  }, fallback);
}

export interface CatalogDetail extends CatalogCard {
  description: string | null;
  lineTotal: number;
  /** ردِ محاسبه: همان چیزی که «چرا این قیمت؟» را جواب می‌دهد. */
  priceTrace: Array<{ label: string; percent: number | null }>;
}

export async function catalogDetail(sku: string): Promise<CatalogDetail | null> {
  const mocked = mock.findProduct(sku);
  const fallback: CatalogDetail | null = mocked
    ? {
        id: null,
        sku: mocked.sku,
        name: mocked.name,
        unit: mocked.unit,
        price: mocked.price,
        listPrice: mocked.price,
        stock: mocked.stock,
        stockLabel: mocked.stockLabel,
        variants: mocked.variants,
        quotaRemaining: null,
        description: null,
        lineTotal: mocked.price,
        priceTrace: [],
      }
    : null;

  return readOptional(async () => {
    // مسیر بک‌اند با شناسهٔ عددی کار می‌کند؛ از روی SKU پیدایش می‌کنیم.
    const list = await api.portal.catalog.list({ q: sku, per_page: 1 });
    const match = list.data.find((item) => item.sku === sku);

    if (match === undefined) return null;

    const { data } = await api.portal.catalog.show(match.id);

    return {
      id: data.id,
      sku: data.sku,
      name: data.name,
      unit: data.unit ?? "—",
      price: data.unit_price,
      listPrice: data.list_unit_price,
      variants: 1,
      quotaRemaining: data.quota_remaining,
      ...availability(data.quota_remaining),
      description: data.description,
      lineTotal: data.line_total,
      priceTrace: readTrace(data.price_trace),
    };
  }, fallback);
}

function readTrace(trace: unknown): Array<{ label: string; percent: number | null }> {
  if (!Array.isArray(trace)) return [];

  return trace.map((step) => {
    const row = (step ?? {}) as Record<string, unknown>;

    return {
      label: String(row.label ?? row.rule ?? "قاعده"),
      percent: typeof row.percent === "number" ? row.percent : null,
    };
  });
}

/* -------------------------------------------------------------------- سفارش */

export interface OrderRow {
  id: string;
  slug: string;
  date: string;
  rows: number;
  amount: number;
  payment: string;
  status: mock.OrderStatus;
  statusLabel: string;
  delivery: string;
}

const paymentTermLabel: Record<string, string> = {
  cash: "نقدی",
  credit_30: "اعتباری ۳۰ روزه",
  credit_60: "اعتباری ۶۰ روزه",
  credit_90: "اعتباری ۹۰ روزه",
};

/**
 * وضعیت‌های بک‌اند از آن‌هایی که UI رنگ و برچسب دارد بیشترند. نگاشت صریح
 * است تا وضعیت تازه‌ای که در بک‌اند اضافه شود، اینجا ساکت رد نشود.
 */
function toUiStatus(status: OrderStatusValue): mock.OrderStatus {
  switch (status) {
    case "credit_blocked":
    case "credit_review":
    case "draft":
    case "placed":
      return "credit_review";
    case "finance_review":
      return "finance_review";
    case "collecting":
      return "collecting";
    case "shipping":
      return "shipping";
    case "delivered":
      return "delivered";
    case "cancelled":
      return "cancelled";
  }
}

export async function portalOrders(query?: { status?: string }): Promise<OrderRow[]> {
  const fallback: OrderRow[] = mock.orders.map((order) => ({
    ...order,
    statusLabel: mock.orderStatusLabel[order.status],
  }));

  return read(async () => {
    const response = await api.portal.orders.list(query);

    return response.data.map((order) => ({
      id: formatRef(order.number),
      slug: String(order.id),
      date: formatDate(order.placed_at),
      rows: order.lines?.length ?? 0,
      amount: order.total,
      payment: paymentTermLabel[order.payment_term] ?? order.payment_term,
      status: toUiStatus(order.status),
      statusLabel: order.status_label,
      delivery: "—",
    }));
  }, fallback);
}

export interface OrderLineRow {
  sku: string;
  name: string;
  quantity: number;
  delivered: number;
  unitPrice: number;
  listUnitPrice: number;
  lineTotal: number;
}

export interface OrderDetail extends OrderRow {
  note: string | null;
  creditBlockReason: string | null;
  subtotal: number;
  discount: number;
  lines: OrderLineRow[];
  timeline: Array<{ to: string; reason: string | null; at: string }>;
}

export async function portalOrder(slug: string): Promise<OrderDetail | null> {
  const mocked = mock.findOrder(slug);
  const fallback: OrderDetail | null = mocked
    ? {
        ...mocked,
        statusLabel: mock.orderStatusLabel[mocked.status],
        note: null,
        creditBlockReason: null,
        subtotal: mocked.amount,
        discount: 0,
        lines: [],
        timeline: [],
      }
    : null;

  return readOptional(async () => {
    const { data } = await api.portal.orders.show(slug);

    return {
      id: formatRef(data.number),
      slug: String(data.id),
      date: formatDate(data.placed_at),
      rows: data.lines?.length ?? 0,
      amount: data.total,
      payment: paymentTermLabel[data.payment_term] ?? data.payment_term,
      status: toUiStatus(data.status),
      statusLabel: data.status_label,
      delivery: "—",
      note: data.note,
      creditBlockReason: data.credit_block_reason,
      subtotal: data.subtotal,
      discount: data.discount,
      lines: (data.lines ?? []).map((line) => ({
        sku: line.sku,
        name: line.name,
        quantity: line.quantity,
        delivered: line.delivered_quantity,
        unitPrice: line.unit_price,
        listUnitPrice: line.list_unit_price,
        lineTotal: line.line_total,
      })),
      timeline: (data.timeline ?? []).map((step) => ({
        to: step.to,
        reason: step.reason,
        at: formatDateTime(step.at),
      })),
    };
  }, fallback);
}

/* -------------------------------------------------------------------- اعتبار */

export interface CreditCard {
  limit: number;
  reserved: number;
  invoiced: number;
  overdue: number;
  free: number;
  utilizationPercent: number;
  blocked: boolean;
}

export async function creditCard(): Promise<CreditCard> {
  const fallback: CreditCard = {
    limit: mock.dealer.creditLimit,
    reserved: 0,
    invoiced: mock.dealer.usedCredit,
    overdue: mock.dealer.overdue,
    free: mock.dealer.freeCredit,
    utilizationPercent: Math.round(
      (mock.dealer.usedCredit / mock.dealer.creditLimit) * 100,
    ),
    blocked: false,
  };

  return read(async () => {
    const { data } = await api.portal.credit.show();

    return {
      limit: data.limit,
      reserved: data.reserved,
      invoiced: data.invoiced,
      overdue: data.overdue,
      free: data.free,
      utilizationPercent: data.utilization_percent,
      blocked: data.blocked,
    };
  }, fallback);
}

export interface StatementRow {
  date: string;
  desc: string;
  ref: string;
  debit: number;
  credit: number;
  balance: number;
}

export async function statement(): Promise<StatementRow[]> {
  return read(async () => {
    const response = await api.portal.credit.statement();

    return response.data.map((entry) => ({
      date: formatDate(entry.at),
      desc: entry.kind_label,
      ref: entry.reason ?? "—",
      // دفتر اعتبار افزودنی است: delta منفی یعنی اعتبار مصرف شده.
      debit: entry.delta < 0 ? Math.abs(entry.delta) : 0,
      credit: entry.delta > 0 ? entry.delta : 0,
      balance: entry.free_after,
    }));
  }, mock.statementEntries);
}

/* -------------------------------------------------------------------- فاکتور */

export interface InvoiceRow {
  id: number;
  number: string;
  issued: string;
  due: string;
  gross: number;
  settled: number;
  outstanding: number;
}

export async function invoices(): Promise<InvoiceRow[]> {
  const fallback: InvoiceRow[] = mock.upcomingDue.map((row, index) => ({
    id: index,
    number: row.invoice,
    issued: "—",
    due: row.due,
    gross: row.amount,
    settled: 0,
    outstanding: row.amount,
  }));

  return read(async () => {
    const response = await api.portal.invoices.list();

    return response.data.map((invoice) => ({
      id: invoice.id,
      number: formatRef(invoice.number),
      issued: formatDate(invoice.issued_at),
      due: formatDate(invoice.due_at),
      gross: invoice.gross,
      settled: invoice.settled,
      outstanding: invoice.outstanding,
    }));
  }, fallback);
}

/* ----------------------------------------------------------------------- چک */

export interface ChequeRow {
  sayadId: string;
  amount: number;
  due: string;
  bank: string;
  status: string;
  statusLabel: string;
}

export async function cheques(): Promise<ChequeRow[]> {
  const fallback: ChequeRow[] = mockChecks.map((cheque) => ({
    sayadId: cheque.sayadId,
    amount: cheque.amount,
    due: cheque.dueDate,
    bank: cheque.bank,
    status: cheque.status,
    statusLabel: checkStatusLabel[cheque.status],
  }));

  return read(async () => {
    const response = await api.portal.cheques.list();

    return response.data.map((cheque) => ({
      sayadId: toPersianDigits(cheque.sayad_id),
      amount: cheque.amount,
      due: formatDate(cheque.due_at),
      bank: cheque.bank_name ?? "—",
      status: cheque.status,
      statusLabel: cheque.status_label,
    }));
  }, fallback);
}

/* ------------------------------------------------------------------ اطلاعیه */

export interface NoticeRow {
  id: number;
  title: string;
  date: string;
  isNew: boolean;
  read: boolean;
  body: string | null;
}

export async function notices(): Promise<NoticeRow[]> {
  const fallback: NoticeRow[] = mock.notices.map((notice) => ({
    ...notice,
    body: null,
  }));

  return read(async () => {
    const response = await api.portal.notices();

    return response.data.map((notice) => ({
      id: notice.id,
      title: notice.title,
      date: formatDate(notice.published_at),
      // «سنجاق‌شده» نزدیک‌ترین چیزی است که بک‌اند به «تازه» دارد.
      isNew: notice.pinned,
      read: !notice.pinned,
      body: notice.body,
    }));
  }, fallback);
}

export interface InboxRow {
  id: string;
  title: string;
  detail: string;
  at: string;
  href: string;
  read: boolean;
  tone: "ok" | "warn" | "stop" | "default";
}

export async function inbox(): Promise<InboxRow[]> {
  return read(async () => {
    const response = await api.portal.notifications.list({ per_page: 10 });

    return response.data.map((item) => ({
      id: String(item.id),
      title: item.subject,
      detail: item.body,
      at: formatDateTime(item.at),
      href: hrefForEvent(item.event),
      read: item.read,
      tone: item.read ? ("default" as const) : ("warn" as const),
    }));
  }, portalInbox);
}

/** رویدادهای اعلان به همان صفحه‌ای می‌روند که کار آنجا تمام می‌شود. */
function hrefForEvent(event: string): string {
  if (event.startsWith("order")) return "/portal/orders";
  if (event.startsWith("quote")) return "/portal/quotes";
  if (event.startsWith("invoice") || event.startsWith("credit")) {
    return "/portal/account/statement";
  }

  return "/portal/notices";
}

/* --------------------------------------------------------------------- پاداش */

export interface RewardStanding {
  enrolled: boolean;
  period: string;
  volume: number;
  currentTier: string | null;
  currentRate: number | null;
  accrued: number;
  nextTier: string | null;
  gapToNext: number | null;
  upliftAtNext: number | null;
  tiers: Array<{ label: string; from: number; percent: number }>;
}

export async function rewards(): Promise<RewardStanding> {
  const fallback: RewardStanding = {
    enrolled: true,
    period: rebateStanding.period,
    volume: rebateStanding.volume,
    currentTier: rebateStanding.currentTier,
    currentRate: rebateStanding.currentRate,
    accrued: rebateStanding.accrued,
    nextTier: rebateStanding.nextTier,
    gapToNext: rebateStanding.toNextTier,
    upliftAtNext: null,
    tiers: [],
  };

  return read(async () => {
    const { data } = await api.portal.rewards();

    return {
      enrolled: data.enrolled,
      period: data.period,
      volume: data.volume,
      currentTier: data.current_tier ?? null,
      currentRate: data.current_rate ?? null,
      accrued: data.accrued ?? 0,
      nextTier: data.next_tier ?? null,
      gapToNext: data.gap_to_next ?? null,
      upliftAtNext: data.uplift_at_next ?? null,
      tiers: data.tiers ?? [],
    };
  }, fallback);
}

/* ------------------------------------------------------------------- گارانتی */

export interface WarrantyRow {
  serial: string;
  customer: string;
  registered: string;
  expires: string;
  active: boolean;
}

export async function warranties(): Promise<WarrantyRow[]> {
  const fallback: WarrantyRow[] = mockWarranties.map((row) => ({
    serial: row.serial,
    customer: row.endUser,
    registered: row.soldAt,
    expires: row.expiresAt,
    active: row.status === "active",
  }));

  return read(async () => {
    const response = await api.portal.warranty.list();

    return response.data.map((row) => ({
      serial: row.serial,
      customer: row.customer_name,
      registered: formatDate(row.registered_at),
      expires: formatDate(row.expires_at),
      active: row.active,
    }));
  }, fallback);
}

/* ------------------------------------------------------------------- استعلام */

export interface QuoteRow {
  id: string;
  slug: string;
  status: string;
  statusLabel: string;
  total: number;
  expires: string;
}

export async function portalQuotes(): Promise<QuoteRow[]> {
  const fallback: QuoteRow[] = mockQuotes.map((quote) => ({
    id: quote.id,
    slug: quote.slug,
    status: quote.status,
    statusLabel: quoteStatusLabel[quote.status],
    total: quote.quotedTotal ?? quote.requestedTotal,
    expires: quote.validUntil ?? "—",
  }));

  return read(async () => {
    const response = await api.portal.quotes.list();

    return response.data.map((quote) => ({
      id: formatRef(quote.number),
      slug: String(quote.id),
      status: quote.status,
      statusLabel: quote.status_label,
      total: quote.total,
      expires: formatDate(quote.expires_at),
    }));
  }, fallback);
}
