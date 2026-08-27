import "server-only";
import { api } from "@/lib/api/server";
import { formatDate, formatDateTime, formatRef, toPersianDigits } from "@/lib/format";
import * as mock from "@/lib/mock";
import {
  auditLog,
  syncErrors as mockSyncErrors,
  syncJobs,
  quoteStatusLabel,
  quotes as mockQuotes,
  taxInvoiceStatusLabel,
  taxInvoiceStatusTone,
  taxInvoices as mockTaxInvoices,
} from "@/lib/mock-features";
import { read, readOptional } from "./source";

type Tone = "ok" | "warn" | "stop" | "default";

/* ---------------------------------------------------------------- نمایندگان */

export interface DealerRow {
  id: string;
  numericId: number | null;
  name: string;
  level: string;
  province: string;
  rep: string;
  status: string;
  tone: Tone;
  joined: string;
}

const tierLabel: Record<string, string> = {
  bronze: "برنزی",
  silver: "نقره‌ای",
  gold: "طلایی",
  platinum: "پلاتین",
};

const dealerStatusLabel: Record<string, string> = {
  active: "فعال",
  suspended: "تعلیق",
  blocked: "بلاک مالی",
  pending: "در انتظار",
};

const dealerStatusTone: Record<string, Tone> = {
  active: "ok",
  suspended: "stop",
  blocked: "warn",
  pending: "default",
};

export async function dealers(query?: { q?: string; status?: string; tier?: string }) {
  const fallback: DealerRow[] = mock.adminDealers.map((dealer) => ({
    id: dealer.id,
    numericId: null,
    name: dealer.name,
    level: dealer.level,
    province: dealer.province,
    rep: dealer.rep,
    status: dealer.status,
    tone: dealer.tone,
    joined: "—",
  }));

  return read(async () => {
    const response = await api.admin.dealers.list(query);

    return response.data.map((dealer) => ({
      id: dealer.code,
      numericId: dealer.id,
      name: dealer.name,
      level: tierLabel[dealer.tier] ?? dealer.tier,
      province: dealer.province ?? "—",
      rep: dealer.sales_rep ?? "—",
      status: dealerStatusLabel[dealer.status] ?? dealer.status,
      tone: dealerStatusTone[dealer.status] ?? "default",
      joined: formatDate(dealer.joined_at),
    }));
  }, fallback);
}

export interface DealerProfile extends DealerRow {
  credit: {
    limit: number;
    reserved: number;
    invoiced: number;
    overdue: number;
    free: number;
    utilizationPercent: number;
    blocked: boolean;
  } | null;
}

/**
 * مسیر پنل با شناسهٔ عددی کار می‌کند ولی نشانی صفحه کد نمایندگی است
 * (`D-1042`)، چون همان چیزی است که کارشناس می‌گوید و می‌نویسد.
 */
export async function dealerProfile(code: string): Promise<DealerProfile | null> {
  const mocked = mock.findDealer(code);
  const fallback: DealerProfile | null = mocked
    ? {
        id: mocked.id,
        numericId: null,
        name: mocked.name,
        level: mocked.level,
        province: mocked.province,
        rep: mocked.rep,
        status: mocked.status,
        tone: mocked.tone,
        joined: "—",
        credit: {
          limit: mocked.balance + mocked.overdue,
          reserved: 0,
          invoiced: mocked.balance,
          overdue: mocked.overdue,
          free: 0,
          utilizationPercent: 100,
          blocked: mocked.status !== "فعال",
        },
      }
    : null;

  return readOptional(async () => {
    const list = await api.admin.dealers.list({ q: code, per_page: 5 });
    const match = list.data.find((dealer) => dealer.code === code);

    if (match === undefined) return null;

    const credit = await api.admin.credit.show(match.id);

    return {
      id: match.code,
      numericId: match.id,
      name: match.name,
      level: tierLabel[match.tier] ?? match.tier,
      province: match.province ?? "—",
      rep: match.sales_rep ?? "—",
      status: dealerStatusLabel[match.status] ?? match.status,
      tone: dealerStatusTone[match.status] ?? "default",
      joined: formatDate(match.joined_at),
      credit: {
        limit: credit.data.limit,
        reserved: credit.data.reserved,
        invoiced: credit.data.invoiced,
        overdue: credit.data.overdue,
        free: credit.data.free,
        utilizationPercent: credit.data.utilization_percent,
        blocked: credit.data.blocked,
      },
    };
  }, fallback);
}

/* ------------------------------------------------------------------- سفارش‌ها */

export interface AdminOrderRow {
  id: string;
  slug: string;
  date: string;
  dealerId: number | null;
  amount: number;
  rows: number;
  status: string;
  tone: Tone;
}

const orderTone: Record<string, Tone> = {
  credit_blocked: "stop",
  credit_review: "warn",
  finance_review: "warn",
  collecting: "default",
  shipping: "default",
  delivered: "ok",
  cancelled: "stop",
};

export async function adminOrders(query?: { status?: string; dealer_id?: number }) {
  const fallback: AdminOrderRow[] = mock.adminOrders.map((order) => ({
    id: order.id,
    slug: order.slug,
    date: order.date,
    dealerId: null,
    amount: order.amount,
    rows: order.rows,
    status: order.status,
    tone: order.tone,
  }));

  return read(async () => {
    const response = await api.admin.orders.list(query);

    return response.data.map((order) => ({
      id: formatRef(order.number),
      slug: String(order.id),
      date: formatDate(order.placed_at),
      dealerId: null,
      amount: order.total,
      rows: order.lines?.length ?? 0,
      status: order.status_label,
      tone: orderTone[order.status] ?? "default",
    }));
  }, fallback);
}

export interface AdminOrderDetail extends AdminOrderRow {
  paymentTerm: string;
  subtotal: number;
  discount: number;
  note: string | null;
  creditBlockReason: string | null;
  lines: Array<{
    sku: string;
    name: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
  timeline: Array<{ to: string; reason: string | null; at: string }>;
  /** کاری که ماشین حالت بک‌اند اجازه می‌دهد — نه فهرست ثابت روی فرانت. */
  allowedTransitions: Array<{ value: string; label: string }>;
}

export async function adminOrder(slug: string): Promise<AdminOrderDetail | null> {
  const mocked = mock.findAdminOrder(slug);
  const fallback: AdminOrderDetail | null = mocked
    ? {
        id: mocked.id,
        slug: mocked.slug,
        date: mocked.date,
        dealerId: null,
        amount: mocked.amount,
        rows: mocked.rows,
        status: mocked.status,
        tone: mocked.tone,
        paymentTerm: "—",
        subtotal: mocked.amount,
        discount: 0,
        note: null,
        creditBlockReason: null,
        lines: [],
        timeline: [],
        allowedTransitions: [],
      }
    : null;

  return readOptional(async () => {
    const response = await api.admin.orders.show(slug);
    const order = response.data;

    return {
      id: formatRef(order.number),
      slug: String(order.id),
      date: formatDate(order.placed_at),
      dealerId: null,
      amount: order.total,
      rows: order.lines?.length ?? 0,
      status: order.status_label,
      tone: orderTone[order.status] ?? "default",
      paymentTerm: order.payment_term,
      subtotal: order.subtotal,
      discount: order.discount,
      note: order.note,
      creditBlockReason: order.credit_block_reason,
      lines: (order.lines ?? []).map((line) => ({
        sku: line.sku,
        name: line.name,
        quantity: line.quantity,
        unitPrice: line.unit_price,
        lineTotal: line.line_total,
      })),
      timeline: (order.timeline ?? []).map((step) => ({
        to: step.to,
        reason: step.reason,
        at: formatDateTime(step.at),
      })),
      allowedTransitions: response.meta?.allowed_transitions ?? [],
    };
  }, fallback);
}

/* ---------------------------------------------------------------------- کالا */

export interface AdminProductRow {
  id: number | null;
  sku: string;
  name: string;
  group: string;
  unit: string;
  taxCode: string | null;
  basePrice: number | null;
  status: string;
  tone: Tone;
}

export async function adminProducts(query?: { q?: string }) {
  const fallback: AdminProductRow[] = mock.adminProducts.map((product) => ({
    id: null,
    sku: product.sku,
    name: product.name,
    group: product.group,
    unit: product.unit,
    taxCode: null,
    basePrice: product.basePrice,
    status: product.status,
    tone: product.tone,
  }));

  return read(async () => {
    const response = await api.admin.products.list(query);

    return response.data.map((product) => ({
      id: product.id,
      sku: product.sku,
      name: product.name,
      group: product.group ?? "—",
      unit: product.unit ?? "—",
      taxCode: product.tax_code,
      basePrice: product.price,
      status: product.active ? "منتشر" : "غیرفعال",
      tone: product.active ? ("ok" as const) : ("warn" as const),
    }));
  }, fallback);
}

export interface AdminProductDetail extends AdminProductRow {
  description: string | null;
  active: boolean;
}

export async function adminProduct(sku: string): Promise<AdminProductDetail | null> {
  const mocked = mock.findAdminProduct(sku);
  const fallback: AdminProductDetail | null = mocked
    ? {
        id: null,
        sku: mocked.sku,
        name: mocked.name,
        group: mocked.group,
        unit: mocked.unit,
        taxCode: null,
        basePrice: mocked.basePrice,
        status: mocked.status,
        tone: mocked.tone,
        description: null,
        active: mocked.status === "منتشر",
      }
    : null;

  return readOptional(async () => {
    const list = await api.admin.products.list({ q: sku, per_page: 5 });
    const match = list.data.find((product) => product.sku === sku);

    if (match === undefined) return null;

    return {
      id: match.id,
      sku: match.sku,
      name: match.name,
      group: match.group ?? "—",
      unit: match.unit ?? "—",
      taxCode: match.tax_code,
      basePrice: match.price,
      status: match.active ? "منتشر" : "غیرفعال",
      tone: match.active ? ("ok" as const) : ("warn" as const),
      description: null,
      active: match.active,
    };
  }, fallback);
}

/* ------------------------------------------------------------- صف مودیان */

export interface TaxRow {
  invoiceId: number | null;
  slug: string;
  uid: string;
  status: string;
  statusLabel: string;
  tone: Tone;
  attempts: number;
  lastError: string | null;
  submitted: string;
}

const taxTone: Record<string, Tone> = {
  accepted: "ok",
  pending: "warn",
  submitted: "default",
  rejected: "stop",
  failed: "stop",
};

export async function taxQueue(query?: { status?: string }) {
  const fallback: TaxRow[] = mockTaxInvoices.map((row) => ({
    invoiceId: null,
    slug: row.slug,
    uid: row.taxUid,
    status: row.status,
    statusLabel: taxInvoiceStatusLabel[row.status],
    tone: taxInvoiceStatusTone[row.status],
    attempts: 1,
    lastError: row.error,
    submitted: row.sentAt ?? "—",
  }));

  return read(async () => {
    const response = await api.admin.taxInvoices.list(query);

    return response.data.map((row) => ({
      invoiceId: row.invoice_id,
      slug: String(row.invoice_id),
      uid: row.uid ?? "—",
      status: row.status,
      statusLabel: row.status_label,
      tone: taxTone[row.status] ?? "default",
      attempts: row.attempts,
      lastError: row.last_error,
      submitted: formatDateTime(row.submitted_at),
    }));
  }, fallback);
}

/* ------------------------------------------------------------ همگام‌سازی */

export interface SyncRunRow {
  id: number | null;
  kind: string;
  source: string;
  status: string;
  tone: Tone;
  imported: number;
  failed: number;
  finished: string;
}

export async function syncRuns() {
  const fallback: SyncRunRow[] = syncJobs.map((job) => ({
    id: null,
    kind: job.entity,
    source: job.source,
    status: job.status,
    tone: job.tone,
    imported: job.records,
    failed: job.errors,
    finished: job.lastRun,
  }));

  return read(async () => {
    const response = await api.admin.sync.runs();

    return response.data.map((run) => ({
      id: run.id,
      kind: run.kind,
      source: run.source,
      status: run.status,
      tone: run.status === "failed" ? ("stop" as const) : ("ok" as const),
      imported: run.imported,
      failed: run.failed,
      finished: formatDateTime(run.finished_at),
    }));
  }, fallback);
}

export interface SyncErrorRow {
  reference: string;
  message: string;
  at: string;
}

export async function syncRunErrors(runId: number): Promise<SyncErrorRow[]> {
  const fallback: SyncErrorRow[] = mockSyncErrors.map((error) => ({
    reference: error.record,
    message: error.message,
    at: error.at,
  }));

  return read(async () => {
    const response = await api.admin.sync.errors(runId);

    return response.data.map((error) => ({
      reference: error.reference,
      message: error.message,
      at: formatDateTime(error.at),
    }));
  }, fallback);
}

/* ----------------------------------------------------------------- ممیزی */

export interface AuditRow {
  id: number;
  action: string;
  subject: string;
  actor: string;
  reason: string | null;
  at: string;
}

export async function audit(query?: { action?: string; subject_type?: string }) {
  const fallback: AuditRow[] = auditLog.map((entry, index) => ({
    id: index,
    action: entry.action,
    subject: entry.target,
    actor: entry.user,
    reason: entry.reason,
    at: entry.at,
  }));

  return read(async () => {
    const response = await api.admin.audit(query);

    return response.data.map((entry) => ({
      id: entry.id,
      action: entry.action,
      subject: entry.subject,
      actor: entry.actor_user_id === null ? "سیستم" : `کاربر ${toPersianDigits(entry.actor_user_id)}`,
      reason: entry.reason,
      at: formatDateTime(entry.at),
    }));
  }, fallback);
}

/* -------------------------------------------------------------- استعلام‌ها */

export interface AdminQuoteRow {
  id: string;
  slug: string;
  dealerId: number | null;
  statusLabel: string;
  total: number;
}

export async function adminQuotes(query?: { status?: string }) {
  const fallback: AdminQuoteRow[] = mockQuotes.map((quote) => ({
    id: quote.id,
    slug: quote.slug,
    dealerId: null,
    statusLabel: quoteStatusLabel[quote.status],
    total: quote.quotedTotal ?? quote.requestedTotal,
  }));

  return read(async () => {
    const response = await api.admin.quotes.list(query);

    return response.data.map((quote) => ({
      id: formatRef(quote.number),
      slug: String(quote.id),
      dealerId: quote.dealer_id ?? null,
      statusLabel: quote.status_label,
      total: quote.total,
    }));
  }, fallback);
}
