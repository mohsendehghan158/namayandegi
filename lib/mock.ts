// Mock data used to drive the UI. Replace with real API calls when the backend is wired up.

export const dealer = {
  name: "نمایندگی البرز",
  code: "D-1042",
  type: "حقوقی",
  level: "نقره‌ای",
  status: "فعال",
  since: "فروردین ۱۴۰۲",
  province: "استان البرز",
  salesRep: "کارشناس ۱",
  balance: 183_500_000,
  freeCredit: 42_000_000,
  creditLimit: 250_000_000,
  usedCredit: 208_000_000,
  overdue: 12_000_000,
  phone: "0912…",
  email: "info@example.com",
  nationalId: "…",
  economicCode: "…",
};

export const products = [
  {
    sku: "SKU-10241",
    name: "نام کالا نمونه ۱",
    brand: "برند نمونه",
    group: "گروه الف",
    unit: "کارتن ۱۲ عددی",
    stock: "ok" as const,
    stockLabel: "موجود",
    price: 1_240_000,
    variants: 1,
  },
  {
    sku: "SKU-10388",
    name: "نام کالا نمونه ۲",
    brand: "برند نمونه",
    group: "گروه الف",
    unit: "بسته ۶ عددی",
    stock: "warn" as const,
    stockLabel: "موجودی محدود",
    price: 890_000,
    variants: 1,
  },
  {
    sku: "SKU-10455",
    name: "نام کالا نمونه ۳",
    brand: "برند نمونه",
    group: "گروه ب",
    unit: "کارتن ۲۴ عددی",
    stock: "stop" as const,
    stockLabel: "ناموجود",
    price: 2_100_000,
    variants: 1,
  },
  {
    sku: "SKU-10502",
    name: "نام کالا نمونه ۴",
    brand: "برند نمونه",
    group: "گروه ب",
    unit: "کارتن ۱۲",
    stock: "ok" as const,
    stockLabel: "موجود",
    price: 3_450_000,
    variants: 4,
  },
  {
    sku: "SKU-10711",
    name: "نام کالا نمونه ۹",
    brand: "برند نمونه",
    group: "گروه الف",
    unit: "عدد",
    stock: "stop" as const,
    stockLabel: "توقف تولید",
    price: 5_100_000,
    variants: 2,
  },
];

export const productVariants = [
  { code: "10502-A", name: "نوع الف", stock: "ok" as const, price: 3_450_000, unit: "کارتن ۱۲" },
  { code: "10502-B", name: "نوع ب", stock: "ok" as const, price: 3_450_000, unit: "کارتن ۱۲" },
  { code: "10502-C", name: "نوع ج", stock: "warn" as const, price: 3_690_000, unit: "کارتن ۱۲" },
  { code: "10502-D", name: "نوع د", stock: "stop" as const, price: null, unit: "کارتن ۱۲" },
];

export const priceBreaks = [
  { from: 1, to: 9, price: 3_450_000, savings: null },
  { from: 10, to: 29, price: 3_310_000, savings: "۴٪" },
  { from: 30, to: null, price: 3_150_000, savings: "۹٪" },
];

export type OrderStatus =
  | "credit_review"
  | "finance_review"
  | "shipping"
  | "delivered"
  | "cancelled"
  | "collecting"
  | "discount_review";

export const orderStatusLabel: Record<OrderStatus, string> = {
  credit_review: "بررسی اعتبار",
  finance_review: "در انتظار تأیید مالی",
  shipping: "در حال ارسال",
  delivered: "تحویل شده",
  cancelled: "لغو شده",
  collecting: "در حال جمع‌آوری",
  discount_review: "تأیید تخفیف",
};

export const orderStatusTone: Record<OrderStatus, "ok" | "warn" | "stop" | "default"> = {
  credit_review: "warn",
  finance_review: "warn",
  shipping: "default",
  delivered: "ok",
  cancelled: "stop",
  collecting: "default",
  discount_review: "warn",
};

export const orders = [
  {
    id: "۱۴۰۴-۰۸۳۰",
    slug: "1404-0830",
    date: "۳۰ آبان",
    rows: 7,
    amount: 30_888_000,
    payment: "اعتباری ۳۰ روزه",
    status: "credit_review" as OrderStatus,
    delivery: "—",
  },
  {
    id: "۱۴۰۴-۰۸۲۱",
    slug: "1404-0821",
    date: "۲۱ آبان",
    rows: 12,
    amount: 31_200_000,
    payment: "اعتباری ۳۰ روزه",
    status: "finance_review" as OrderStatus,
    delivery: "—",
  },
  {
    id: "۱۴۰۴-۰۸۱۴",
    slug: "1404-0814",
    date: "۱۴ آبان",
    rows: 8,
    amount: 19_400_000,
    payment: "نقدی",
    status: "shipping" as OrderStatus,
    delivery: "بارنامه ۴۴۱۲",
  },
  {
    id: "۱۴۰۴-۰۸۰۲",
    slug: "1404-0802",
    date: "۲ آبان",
    rows: 23,
    amount: 77_050_000,
    payment: "اعتباری ۶۰ روزه",
    status: "delivered" as OrderStatus,
    delivery: "۹ آبان",
  },
  {
    id: "۱۴۰۴-۰۷۲۶",
    slug: "1404-0726",
    date: "۲۶ مهر",
    rows: 4,
    amount: 8_900_000,
    payment: "—",
    status: "cancelled" as OrderStatus,
    delivery: "—",
  },
];

export const proformas = [
  { id: "PF-۲۲۰۴", date: "۲۸ آبان", amount: 30_888_000, validUntil: "۵ آذر", valid: true },
  { id: "PF-۲۱۸۷", date: "۱۹ آبان", amount: 9_400_000, validUntil: "۲۶ آبان", valid: false },
];

export const statementEntries = [
  { date: "۲ آبان", desc: "فاکتور فروش", ref: "INV-۹۹۱۲", debit: 77_050_000, credit: 0, balance: 183_500_000 },
  { date: "۲۸ مهر", desc: "واریز بانکی", ref: "PAY-۴۴۱", debit: 0, credit: 50_000_000, balance: 106_450_000 },
  { date: "۱۹ مهر", desc: "فاکتور فروش", ref: "INV-۹۸۷۰", debit: 31_200_000, credit: 0, balance: 156_450_000 },
  { date: "۱۰ مهر", desc: "برگشت از فروش", ref: "CN-۱۰۲", debit: 0, credit: 4_200_000, balance: 125_250_000 },
];

export const upcomingDue = [
  { invoice: "INV-۹۸۷۰", due: "۱۹ آبان — ۱۱ روز گذشته", amount: 12_000_000, tone: "stop" as const, label: "معوق" },
  { invoice: "INV-۹۹۱۲", due: "سررسید ۲ آذر", amount: 77_050_000, tone: "warn" as const, label: "۳ روز مانده" },
];

export const notices = [
  { id: 1, title: "تغییر لیست قیمت از ۱ آذر", date: "۲۷ آبان", isNew: true, read: false },
  { id: 2, title: "شرایط جشنوارهٔ پاییز", date: "۲۴ آبان", isNew: true, read: false },
  { id: 3, title: "تعطیلی انبار در ایام…", date: "۱۲ آبان", isNew: false, read: true },
  { id: 4, title: "بروزرسانی شرایط گارانتی", date: "۲ آبان", isNew: false, read: true },
];

export const portalUsers = [
  { name: "کاربر نمونه ۱", phone: "0912…", role: "مالک", orderLimit: "نامحدود", lastLogin: "امروز", active: true },
  { name: "کاربر نمونه ۲", phone: "0935…", role: "خریدار", orderLimit: "۵۰٬۰۰۰٬۰۰۰", lastLogin: "دیروز", active: true },
  { name: "کاربر نمونه ۳", phone: "0919…", role: "حسابدار", orderLimit: "—", lastLogin: "۵ روز پیش", active: false },
];

// ---------------- Admin ----------------

export const adminDealers = [
  { id: "D-1042", name: "نمایندگی البرز", level: "نقره‌ای", province: "البرز", rep: "کارشناس ۱", purchase3m: 210_000_000, balance: 183_500_000, overdue: 12_000_000, status: "فعال" as const, tone: "ok" as const },
  { id: "D-1008", name: "نمایندگی فارس", level: "طلایی", province: "فارس", rep: "کارشناس ۲", purchase3m: 940_000_000, balance: 288_000_000, overdue: 0, status: "فعال" as const, tone: "ok" as const },
  { id: "D-1015", name: "نمایندگی خراسان", level: "نقره‌ای", province: "خراسان رضوی", rep: "کارشناس ۳", purchase3m: 310_000_000, balance: 99_000_000, overdue: 12_000_000, status: "بلاک مالی" as const, tone: "warn" as const },
  { id: "D-1031", name: "نمایندگی گیلان", level: "برنزی", province: "گیلان", rep: "کارشناس ۱", purchase3m: 88_000_000, balance: 22_400_000, overdue: 0, status: "فعال" as const, tone: "ok" as const },
  { id: "D-0994", name: "نمایندگی یزد", level: "برنزی", province: "یزد", rep: "کارشناس ۳", purchase3m: 0, balance: 4_100_000, overdue: 4_100_000, status: "تعلیق" as const, tone: "stop" as const },
];

export const adminOrders = [
  {
    id: "۱۴۰۴-۰۸۳۰",
    slug: "1404-0830", date: "۳۰ آبان", dealer: "نمایندگی البرز", rep: "کارشناس ۱", rows: 7, amount: 30_888_000, status: "بررسی اعتبار", tone: "warn" as const, warehouse: "مرکزی" },
  {
    id: "۱۴۰۴-۰۸۲۹",
    slug: "1404-0829", date: "۲۹ آبان", dealer: "نمایندگی فارس", rep: "کارشناس ۲", rows: 31, amount: 91_000_000, status: "بلاک اعتباری", tone: "stop" as const, warehouse: "جنوب" },
  {
    id: "۱۴۰۴-۰۸۲۸",
    slug: "1404-0828", date: "۲۸ آبان", dealer: "نمایندگی گیلان", rep: "کارشناس ۱", rows: 14, amount: 22_400_000, status: "در حال جمع‌آوری", tone: "default" as const, warehouse: "شمال" },
  {
    id: "۱۴۰۴-۰۸۲۴",
    slug: "1404-0824", date: "۲۴ آبان", dealer: "نمایندگی اصفهان", rep: "کارشناس ۳", rows: 9, amount: 44_100_000, status: "ارسال شده", tone: "default" as const, warehouse: "مرکزی" },
  {
    id: "۱۴۰۴-۰۸۲۱",
    slug: "1404-0821", date: "۲۱ آبان", dealer: "نمایندگی البرز", rep: "کارشناس ۱", rows: 12, amount: 13_793_000, status: "تأیید تخفیف", tone: "warn" as const, warehouse: "مرکزی" },
];

export const approvalQueue = [
  { order: "۱۴۰۴-۰۸۳۰", orderSlug: "1404-0830", dealer: "نمایندگی البرز", amount: 30_888_000, freeCredit: 42_000_000, reason: "کافی", reasonTone: "ok" as const, waiting: "۲ ساعت", action: "approve" as const },
  { order: "۱۴۰۴-۰۸۲۹", orderSlug: "1404-0829", dealer: "نمایندگی فارس", amount: 91_000_000, freeCredit: 12_000_000, reason: "عبور از سقف", reasonTone: "stop" as const, waiting: "۱ روز", action: "raise" as const },
  { order: "۱۴۰۴-۰۸۲۷", orderSlug: "1404-0827", dealer: "نمایندگی خراسان", amount: 19_400_000, freeCredit: 88_000_000, reason: "معوقهٔ ۱۲ میلیون", reasonTone: "stop" as const, waiting: "۲ روز", action: "release" as const },
  { order: "۱۴۰۴-۰۸۲۱", orderSlug: "1404-0821", dealer: "نمایندگی البرز", amount: 13_793_000, freeCredit: 42_000_000, reason: "تخفیف خارج از سقف", reasonTone: "warn" as const, waiting: "۹ روز", action: "approve" as const },
];

export const dealerRequests = {
  received: [
    { name: "متقاضی الف", info: "تهران · ۲ روز پیش" },
    { name: "متقاضی ب", info: "کرمان · ۵ روز پیش" },
  ],
  documents: [{ name: "متقاضی ج", info: "مدارک ناقص" }],
  finance: [{ name: "متقاضی د", info: "استعلام اعتباری" }],
  contract: [] as { name: string; info: string }[],
};

export const adminProducts = [
  { sku: "SKU-10241", name: "نام کالا نمونه ۱", group: "گروه الف", unit: "عدد", variants: 1, stockTotal: 1_400, basePrice: 1_240_000, status: "منتشر", tone: "ok" as const },
  { sku: "SKU-10502", name: "نام کالا نمونه ۴", group: "گروه ب", unit: "عدد", variants: 4, stockTotal: 890, basePrice: 3_450_000, status: "منتشر", tone: "ok" as const },
  { sku: "SKU-10711", name: "نام کالا نمونه ۹", group: "گروه الف", unit: "عدد", variants: 2, stockTotal: 0, basePrice: 5_100_000, status: "توقف تولید", tone: "warn" as const },
];

export const priceLists = [
  { name: "لیست پایهٔ ۱۴۰۴", scope: "همه", currency: "ریال", from: "۱ فروردین", to: "۳۰ آبان", items: 1_248, status: "فعال", tone: "ok" as const },
  { name: "لیست آذر ۱۴۰۴", scope: "همه", currency: "ریال", from: "۱ آذر", to: "—", items: 1_248, status: "زمان‌بندی‌شده", tone: "warn" as const },
  { name: "طلایی — تخفیف پایه", scope: "سطح طلایی", currency: "ریال", from: "۱ فروردین", to: "—", items: 940, status: "فعال", tone: "ok" as const },
];

export const discountRules = [
  { priority: 1, name: "تخفیف حجمی گروه الف", type: "ردیفی", condition: "تعداد ≥ ۱۰", value: "۵٪", exclusive: false, range: "دائم", status: "فعال" },
  { priority: 2, name: "کمپین پاییز", type: "ردیفی", condition: "گروه ب", value: "۳٪", exclusive: false, range: "تا ۳۰ آذر", status: "فعال" },
  { priority: 3, name: "تخفیف سبد بزرگ", type: "سبدی", condition: "جمع ≥ ۱۰۰ م", value: "۲٪", exclusive: true, range: "دائم", status: "فعال" },
  { priority: 4, name: "تخفیف نقدی", type: "پرداختی", condition: "شرایط نقدی", value: "۲٪", exclusive: false, range: "دائم", status: "فعال" },
];

export const inventory = [
  { name: "نام کالا نمونه ۱", central: 940, north: 310, south: 150, reserved: 220, sellable: 1_180, incoming: 0 },
  { name: "نام کالا نمونه ۲", central: 12, north: 0, south: 4, reserved: 12, sellable: 4, incoming: 500 },
  { name: "نام کالا نمونه ۵", central: 32, north: 0, south: 0, reserved: 32, sellable: 0, incoming: 0 },
];

export const expiringReservations = [
  { order: "۱۴۰۴-۰۸۲۱", orderSlug: "1404-0821", dealer: "نمایندگی البرز", detail: "۱۲ عدد · رزرو تا ۲ ساعت دیگر" },
  { order: "۱۴۰۴-۰۸۲۹", orderSlug: "1404-0829", dealer: "نمایندگی فارس", detail: "۵۰ عدد · رزرو تا ۵ ساعت دیگر" },
];

export const shipments = [
  { id: "SH-۵۵۱۲", order: "۱۴۰۴-۰۸۲۸", orderSlug: "1404-0828", dealer: "نمایندگی گیلان", warehouse: "شمال", items: 14, weight: "۸۴ کیلو", dest: "رشت", stage: "ready" as const },
  { id: "SH-۵۵۱۰", order: "۱۴۰۴-۰۸۲۴", orderSlug: "1404-0824", dealer: "نمایندگی اصفهان", warehouse: "مرکزی", items: 9, weight: "۱۲۰ کیلو", dest: "اصفهان", stage: "waybill" as const },
];

export const receipts = [
  { dealer: "نمایندگی البرز", amount: 12_000_000, date: "۳۰ آبان", bank: "بانک نمونه", ref: "۴۴۱۲۹۸", invoice: "INV-۹۸۷۰" },
  { dealer: "نمایندگی گیلان", amount: 25_000_000, date: "۲۹ آبان", bank: "بانک نمونه", ref: "۴۴۱۱۰۲", invoice: null },
  { dealer: "نمایندگی فارس", amount: 97_000_000, date: "۲۹ آبان", bank: "بانک نمونه", ref: null, invoice: null },
];

export const reconciliation = [
  { dealer: "نمایندگی البرز", system: 183_500_000, accounting: 183_500_000, diff: 0, reason: "—", tone: "ok" as const },
  { dealer: "نمایندگی خراسان", system: 99_000_000, accounting: 97_800_000, diff: 1_200_000, reason: "فاکتور صادرنشده در حسابداری", tone: "warn" as const },
  { dealer: "نمایندگی یزد", system: 4_100_000, accounting: 6_100_000, diff: -2_000_000, reason: "پرداخت ثبت‌نشده اینجا", tone: "warn" as const },
];

export const creditBlocks = [
  { dealer: "نمایندگی فارس", type: "عبور از سقف", amount: 91_000_000, since: "۲۹ آبان", blockedOrders: 1 },
  { dealer: "نمایندگی خراسان", type: "معوقهٔ سررسیدگذشته", amount: 12_000_000, since: "۲۷ آبان", blockedOrders: 2 },
  { dealer: "نمایندگی یزد", type: "چک برگشتی", amount: 4_100_000, since: "۱۹ آبان", blockedOrders: 0 },
];

export const agingBuckets = [
  { range: "سررسید نشده", amount: 16_560_000_000, dealers: 62 },
  { range: "۱ تا ۳۰ روز", amount: 1_420_000_000, dealers: 11 },
  { range: "۳۱ تا ۶۰ روز", amount: 680_000_000, dealers: 4 },
  { range: "بیش از ۶۰ روز", amount: 240_000_000, dealers: 2 },
];

export const adminNotices = [
  { title: "تغییر لیست قیمت از ۱ آذر", info: "۲۷ آبان · همه", read: 51, total: 84, tone: "warn" as const },
  { title: "شرایط جشنوارهٔ پاییز", info: "۲۴ آبان · سطح طلایی", read: 18, total: 20, tone: "ok" as const },
  { title: "تعطیلی انبار", info: "۱۲ آبان · همه", read: 84, total: 84, tone: "ok" as const },
];

export const companyUsers = [
  { name: "کاربر شرکت ۱", role: "مدیر فروش", scope: "همهٔ نمایندگان", twoFactor: true, lastLogin: "امروز", active: true },
  { name: "کاربر شرکت ۲", role: "کارشناس فروش", scope: "۲۴ نماینده", twoFactor: true, lastLogin: "امروز", active: true },
  { name: "کاربر شرکت ۳", role: "مالی", scope: "همه (مالی)", twoFactor: false, lastLogin: "دیروز", active: true },
  { name: "کاربر شرکت ۴", role: "انبار", scope: "انبار شمال", twoFactor: true, lastLogin: "۳ روز پیش", active: false },
];

export const topDealers = [
  { name: "نمایندگی الف", amount: "۴۸۰ میلیون", pct: "۱۱۲٪ هدف", tone: "ok" as const },
  { name: "نمایندگی ب", amount: "۳۹۰ میلیون", pct: "۹۸٪", tone: "ok" as const },
  { name: "نمایندگی ج", amount: "۳۱۰ میلیون", pct: "۶۴٪", tone: "warn" as const },
];

export const churnRisk = [
  { name: "نمایندگی د", info: "۵۲ روز بدون سفارش" },
  { name: "نمایندگی ه", info: "سبد خرید ۴۰٪ کوچک شده" },
];

export const todaysTasks = [
  { title: "۹ سفارش منتظر تأیید", detail: "۳ مورد بیش از ۲۴ ساعت", tone: "stop" as const, tag: "فوری", href: "/admin/approvals" },
  { title: "۶ فیش در انتظار تأیید", detail: "جمع ۱۳۴ میلیون", tone: "warn" as const, tag: "مالی", href: "/admin/invoices" },
  { title: "۴ درخواست نمایندگی", detail: "۲ مورد مدارک ناقص", tone: "default" as const, tag: null, href: "/admin/dealer-requests" },
  { title: "۱۱ رزرو منقضی‌شونده", detail: "تا ۶ ساعت آینده", tone: "warn" as const, tag: "انبار", href: "/admin/inventory" },
  { title: "۱ صورتحساب رد شده در مودیان", detail: "شناسهٔ کالا نامعتبر · اعتبار مالیاتی ندارد", tone: "stop" as const, tag: "مالیاتی", href: "/admin/tax-invoices" },
  { title: "۱ استعلام منتظر قیمت‌گذاری", detail: "نمایندگی فارس · ۸۸ میلیون", tone: "warn" as const, tag: "فروش", href: "/admin/quotes" },
];

// ---------------- lookups ----------------
// Detail pages resolve their route param through these, so an unknown id
// renders the not-found page instead of someone else's data.

export function findOrder(slug: string) {
  return orders.find((o) => o.slug === slug);
}

export function findAdminOrder(slug: string) {
  return adminOrders.find((o) => o.slug === slug);
}

export function findDealer(id: string) {
  return adminDealers.find((d) => d.id === id);
}

export function findProduct(sku: string) {
  return products.find((p) => p.sku === sku);
}

export function findAdminProduct(sku: string) {
  return adminProducts.find((p) => p.sku === sku);
}
