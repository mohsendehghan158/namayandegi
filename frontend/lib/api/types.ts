/**
 * شکل پاسخ‌های بک‌اند، دست‌نویس و عمداً نزدیک به منبع.
 *
 * قاعده‌ای که در هر دو سمت رعایت می‌شود: هر چیزی که «مبلغ» است عدد صحیح
 * ریالی است. بک‌اند هرگز رشتهٔ قالب‌بندی‌شده نمی‌فرستد و فرانت هرگز روی
 * این اعداد حساب اعشاری نمی‌کند.
 */

export interface Paginated<T> {
  data: T[];
  meta?: {
    current_page?: number;
    last_page?: number;
    per_page?: number;
    total?: number;
  };
}

export interface Wrapped<T> {
  data: T;
}

/* ---------- هویت ---------- */

export type RoleValue =
  | "admin"
  | "sales_rep"
  | "finance"
  | "dealer_owner"
  | "dealer_buyer";

export interface AuthenticatedUser {
  id: number;
  name: string;
  email: string;
  role: RoleValue;
  role_label: string;
  is_staff: boolean;
  dealer?: {
    id: number;
    code: string;
    name: string;
    tier: string;
  };
}

/* ---------- کاتالوگ ---------- */

export interface CatalogItem {
  id: number;
  sku: string;
  name: string;
  group: string | null;
  unit: string | null;
  list_unit_price: number;
  unit_price: number;
  quota_remaining: number | null;
}

export interface CatalogItemDetail extends CatalogItem {
  description: string | null;
  quantity: number;
  line_total: number;
  price_trace: PriceTraceStep[];
}

export interface PriceTraceStep {
  rule?: string;
  label?: string;
  percent?: number;
  from?: number;
  to?: number;
  [key: string]: unknown;
}

export interface AdminProduct {
  id: number;
  sku: string;
  name: string;
  group: string | null;
  unit: string | null;
  tax_code: string | null;
  active: boolean;
  price: number | null;
  quota_remaining: number | null;
}

export interface ProductInput {
  sku: string;
  name: string;
  description?: string | null;
  group_code: string;
  unit: string;
  /** بدون شناسهٔ کالا/خدمت، صورتحساب الکترونیکی رد می‌شود. */
  tax_code: string;
  active?: boolean;
}

/* ---------- سفارش ---------- */

export type OrderStatusValue =
  | "draft"
  | "placed"
  | "credit_review"
  | "credit_blocked"
  | "finance_review"
  | "collecting"
  | "shipping"
  | "delivered"
  | "cancelled";

export interface OrderLine {
  product_id: number;
  sku: string;
  name: string;
  quantity: number;
  delivered_quantity: number;
  list_unit_price: number;
  unit_price: number;
  line_total: number;
  price_trace: PriceTraceStep[] | null;
}

export interface OrderTransition {
  from: string | null;
  to: string;
  reason: string | null;
  at: string | null;
}

export interface Order {
  id: number;
  number: string;
  status: OrderStatusValue;
  status_label: string;
  payment_term: string;
  subtotal: number;
  discount: number;
  total: number;
  credit_block_reason: string | null;
  note: string | null;
  placed_at: string | null;
  lines?: OrderLine[];
  timeline?: OrderTransition[];
}

export interface PlaceOrderInput {
  lines: Array<{ product_id: number; quantity: number }>;
  payment_term: string;
  note?: string | null;
}

export interface PlacedOrder {
  order_id: number;
  status: OrderStatusValue;
  status_label: string;
  total: number;
  credit_blocked: boolean;
  credit_block_label: string | null;
  shortfall: number | null;
  quota_approval_needed: boolean;
}

/* ---------- اعتبار ---------- */

export interface CreditSnapshot {
  dealer_id?: number;
  limit: number;
  reserved: number;
  invoiced: number;
  overdue: number;
  free: number;
  utilization_percent: number;
  blocked: boolean;
}

export interface LedgerEntry {
  id: number;
  kind: string;
  kind_label: string;
  delta: number;
  free_after: number;
  reason: string | null;
  meta: Record<string, unknown> | null;
  at: string | null;
}

/* ---------- فاکتور و صورتحساب ---------- */

export interface Invoice {
  id: number;
  number: string;
  order_id: number | null;
  net: number;
  vat: number;
  gross: number;
  settled: number;
  outstanding: number;
  issued_at: string | null;
  due_at: string | null;
}

export interface TaxSubmission {
  invoice_id: number;
  uid: string | null;
  status: string;
  status_label: string;
  reference_id: string | null;
  attempts: number;
  last_error: string | null;
  submitted_at: string | null;
}

/* ---------- پرداخت ---------- */

export interface Cheque {
  sayad_id: string;
  amount: number;
  due_at: string | null;
  drawer_name?: string | null;
  bank_name: string | null;
  blocked?: boolean;
  status: string;
  status_label: string;
}

export interface AllocationPlan {
  allocations: Array<{ invoice_id: number; amount: number }>;
  allocated_total: number;
  on_account: number;
}

/* ---------- اعلان ---------- */

export interface NotificationItem {
  id: number;
  event: string;
  subject: string;
  body: string;
  read: boolean;
  at: string | null;
}

export interface Notice {
  id: number;
  title: string;
  body: string;
  pinned: boolean;
  published_at: string | null;
}

/* ---------- استعلام قیمت ---------- */

export interface QuoteSummary {
  id: number;
  number: string;
  status: string;
  status_label: string;
  total: number;
  expires_at?: string | null;
  dealer_id?: number;
}

export interface QuoteDetail extends QuoteSummary {
  lines: Array<{
    id: number;
    sku: string;
    name: string;
    quantity: number;
    list_unit_price: number;
    offered_unit_price: number | null;
  }>;
  messages: Array<{ side: string; body: string; at: string | null }>;
}

export interface AdminQuoteLine {
  id: number;
  sku: string;
  name: string;
  quantity: number;
  list_unit_price: number;
  offered_unit_price: number | null;
  floor_unit_price: number;
  margin_percent: number;
  discount_percent: number;
  below_floor: boolean;
}

/* ---------- پاداش ---------- */

export interface RebateStanding {
  enrolled: boolean;
  period: string;
  volume: number;
  current_tier?: string | null;
  current_rate?: number | null;
  accrued?: number;
  next_tier?: string | null;
  gap_to_next?: number | null;
  uplift_at_next?: number | null;
  tiers?: Array<{ label: string; from: number; percent: number }>;
}

/* ---------- گارانتی ---------- */

export interface WarrantyRegistration {
  id: number;
  serial: string;
  customer_name: string;
  registered_at: string | null;
  expires_at: string | null;
  active: boolean;
}

/* ---------- شبکهٔ نمایندگان ---------- */

export interface Dealer {
  id: number;
  code: string;
  name: string;
  tier: string;
  status: string;
  province: string | null;
  sales_rep: string | null;
  joined_at: string | null;
}

/* ---------- قیمت‌گذاری ---------- */

export interface QuotedPrice {
  product_id: number;
  quantity: number;
  list_unit_price: number;
  final_unit_price: number;
  unit_discount: number;
  line_total: number;
  trace: PriceTraceStep[];
}

/* ---------- همگام‌سازی و ممیزی ---------- */

export interface SyncRun {
  id: number;
  kind: string;
  source: string;
  status: string;
  imported: number;
  failed: number;
  started_at: string | null;
  finished_at: string | null;
}

export interface SyncError {
  reference: string;
  message: string;
  at: string | null;
}

export interface AuditEntry {
  id: number;
  action: string;
  subject: string;
  actor_user_id: number | null;
  reason: string | null;
  meta: Record<string, unknown> | null;
  at: string | null;
}
