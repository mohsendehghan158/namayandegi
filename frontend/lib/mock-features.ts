// Mock data for the features added after the first release. Kept separate from
// mock.ts so the original wireframe data stays easy to read.
// Replace with real API calls when the backend is wired up.

// ---------------- سامانه مودیان ----------------

export type TaxInvoiceStatus =
  | "sent" // پذیرفته‌شده در کارپوشه
  | "queued" // در صف ارسال
  | "rejected" // رد شده، نیازمند اصلاح
  | "draft"; // صادر نشده

export const taxInvoiceStatusLabel: Record<TaxInvoiceStatus, string> = {
  sent: "پذیرفته شده",
  queued: "در صف ارسال",
  rejected: "رد شده",
  draft: "صادر نشده",
};

export const taxInvoiceStatusTone: Record<
  TaxInvoiceStatus,
  "ok" | "warn" | "stop" | "default"
> = {
  sent: "ok",
  queued: "warn",
  rejected: "stop",
  draft: "default",
};

export type TaxPattern = "sale" | "return" | "correction";

export const taxPatternLabel: Record<TaxPattern, string> = {
  sale: "فروش",
  return: "برگشت از فروش",
  correction: "اصلاحی",
};

export const taxInvoices = [
  {
    id: "INV-۹۹۱۲",
    slug: "INV-9912",
    orderSlug: "1404-0802",
    dealer: "نمایندگی البرز",
    amount: 77_050_000,
    issuedAt: "۲ آبان ۱۴۰۴",
    taxUid: "A1B2C3D4E5F6A7B8C9D0E1F2",
    pattern: "sale" as TaxPattern,
    status: "sent" as TaxInvoiceStatus,
    error: null as string | null,
    sentAt: "۲ آبان · ۱۴:۳۲",
  },
  {
    id: "INV-۹۹۴۰",
    slug: "INV-9940",
    orderSlug: "1404-0814",
    dealer: "نمایندگی البرز",
    amount: 19_400_000,
    issuedAt: "۱۴ آبان ۱۴۰۴",
    taxUid: "B2C3D4E5F6A7B8C9D0E1F2A3",
    pattern: "sale" as TaxPattern,
    status: "queued" as TaxInvoiceStatus,
    error: null,
    sentAt: null,
  },
  {
    id: "INV-۹۹۵۵",
    slug: "INV-9955",
    orderSlug: "1404-0824",
    dealer: "نمایندگی اصفهان",
    amount: 44_100_000,
    issuedAt: "۲۴ آبان ۱۴۰۴",
    taxUid: "C3D4E5F6A7B8C9D0E1F2A3B4",
    pattern: "sale" as TaxPattern,
    status: "rejected" as TaxInvoiceStatus,
    error: "شناسهٔ کالا/خدمت برای ردیف ۳ نامعتبر است",
    sentAt: "۲۴ آبان · ۰۹:۱۱",
  },
  {
    id: "CN-۱۰۲",
    slug: "CN-102",
    orderSlug: "1404-0802",
    dealer: "نمایندگی البرز",
    amount: 4_200_000,
    issuedAt: "۱۰ مهر ۱۴۰۴",
    taxUid: "D4E5F6A7B8C9D0E1F2A3B4C5",
    pattern: "return" as TaxPattern,
    status: "sent" as TaxInvoiceStatus,
    error: null,
    sentAt: "۱۰ مهر · ۱۶:۰۵",
  },
  {
    id: "INV-۹۹۶۱",
    slug: "INV-9961",
    orderSlug: "1404-0828",
    dealer: "نمایندگی گیلان",
    amount: 22_400_000,
    issuedAt: "۲۸ آبان ۱۴۰۴",
    taxUid: "—",
    pattern: "sale" as TaxPattern,
    status: "draft" as TaxInvoiceStatus,
    error: null,
    sentAt: null,
  },
];

export const taxSettings = {
  memoryUid: "A1B2C3D4E5F6A7B8",
  economicCode: "۴۱۱۱۲۲۲۳۳۳۴۴",
  certificateExpires: "۱۵ اسفند ۱۴۰۴",
  lastSync: "امروز · ۰۸:۴۰",
  queueDepth: 1,
};

export function findTaxInvoice(slug: string) {
  return taxInvoices.find((t) => t.slug === slug);
}

// ---------------- چک صیادی ----------------

export type CheckStatus =
  | "registered"
  | "confirmed"
  | "cashed"
  | "bounced"
  | "pending";

export const checkStatusLabel: Record<CheckStatus, string> = {
  registered: "ثبت‌شده در صیاد",
  confirmed: "تأیید گیرنده",
  cashed: "وصول شده",
  bounced: "برگشت خورده",
  pending: "در انتظار تأیید",
};

export const checkStatusTone: Record<
  CheckStatus,
  "ok" | "warn" | "stop" | "default"
> = {
  registered: "default",
  confirmed: "ok",
  cashed: "ok",
  bounced: "stop",
  pending: "warn",
};

export const checks = [
  {
    sayadId: "۱۲۳۴۵۶۷۸۹۰۱۲۳۴۵۶",
    bank: "بانک نمونه",
    amount: 25_000_000,
    dueDate: "۱۵ آذر ۱۴۰۴",
    issuer: "نمایندگی البرز",
    dealer: "نمایندگی البرز",
    status: "confirmed" as CheckStatus,
    inquiry: { color: "سفید", bouncedCount: 0, checkedAt: "۲۸ آبان" },
  },
  {
    sayadId: "۲۳۴۵۶۷۸۹۰۱۲۳۴۵۶۷",
    bank: "بانک نمونه",
    amount: 20_000_000,
    dueDate: "۵ دی ۱۴۰۴",
    issuer: "نمایندگی البرز",
    dealer: "نمایندگی البرز",
    status: "pending" as CheckStatus,
    inquiry: { color: "سفید", bouncedCount: 0, checkedAt: "۲۸ آبان" },
  },
  {
    sayadId: "۳۴۵۶۷۸۹۰۱۲۳۴۵۶۷۸",
    bank: "بانک نمونه",
    amount: 4_100_000,
    dueDate: "۱۹ آبان ۱۴۰۴",
    issuer: "نمایندگی یزد",
    dealer: "نمایندگی یزد",
    status: "bounced" as CheckStatus,
    inquiry: { color: "قهوه‌ای", bouncedCount: 2, checkedAt: "۲۰ آبان" },
  },
];

// ---------------- استعلام قیمت (RFQ) ----------------

export type QuoteStatus =
  | "submitted"
  | "quoted"
  | "negotiating"
  | "accepted"
  | "rejected"
  | "expired";

export const quoteStatusLabel: Record<QuoteStatus, string> = {
  submitted: "در انتظار قیمت‌گذاری",
  quoted: "قیمت پیشنهاد شد",
  negotiating: "در حال مذاکره",
  accepted: "پذیرفته شد",
  rejected: "رد شد",
  expired: "منقضی",
};

export const quoteStatusTone: Record<
  QuoteStatus,
  "ok" | "warn" | "stop" | "default"
> = {
  submitted: "warn",
  quoted: "default",
  negotiating: "warn",
  accepted: "ok",
  rejected: "stop",
  expired: "stop",
};

export type QuoteMessage = {
  from: "dealer" | "company";
  author: string;
  at: string;
  text: string;
};

export const quotes = [
  {
    id: "RFQ-۱۰۴",
    slug: "RFQ-104",
    dealer: "نمایندگی البرز",
    createdAt: "۲۹ آبان",
    status: "quoted" as QuoteStatus,
    validUntil: "۶ آذر",
    requestedTotal: 412_000_000,
    quotedTotal: 396_500_000,
    lines: [
      { sku: "SKU-10502", name: "نام کالا نمونه ۴", qty: 120, listPrice: 3_450_000, quoted: 3_150_000 },
      { sku: "SKU-10241", name: "نام کالا نمونه ۱", qty: 40, listPrice: 1_240_000, quoted: 1_180_000 },
    ],
    messages: [
      {
        from: "dealer" as const,
        author: "نمایندگی البرز",
        at: "۲۹ آبان · ۱۰:۱۲",
        text: "برای پروژهٔ یک مشتری سازمانی نیاز به ۱۲۰ کارتن داریم. اگر قیمت بهتری بدهید تا آخر هفته قطعی می‌کنیم.",
      },
      {
        from: "company" as const,
        author: "کارشناس ۱",
        at: "۲۹ آبان · ۱۵:۴۰",
        text: "با توجه به حجم، پلهٔ ۳۰+ را اعمال کردم و روی کالای نمونه ۱ هم ۵٪ اضافه دادم. اعتبار پیشنهاد تا ۶ آذر است.",
      },
    ] as QuoteMessage[],
  },
  {
    id: "RFQ-۱۰۳",
    slug: "RFQ-103",
    dealer: "نمایندگی فارس",
    createdAt: "۲۶ آبان",
    status: "submitted" as QuoteStatus,
    validUntil: null,
    requestedTotal: 88_000_000,
    quotedTotal: null,
    lines: [
      { sku: "SKU-10388", name: "نام کالا نمونه ۲", qty: 60, listPrice: 890_000, quoted: null },
      { sku: "SKU-10455", name: "نام کالا نمونه ۳", qty: 16, listPrice: 2_100_000, quoted: null },
    ],
    messages: [
      {
        from: "dealer" as const,
        author: "نمایندگی فارس",
        at: "۲۶ آبان · ۰۹:۰۰",
        text: "امکان تحویل مرحله‌ای در دو نوبت هست؟",
      },
    ] as QuoteMessage[],
  },
  {
    id: "RFQ-۱۰۱",
    slug: "RFQ-101",
    dealer: "نمایندگی البرز",
    createdAt: "۱۲ آبان",
    status: "accepted" as QuoteStatus,
    validUntil: "۱۹ آبان",
    requestedTotal: 61_000_000,
    quotedTotal: 58_400_000,
    lines: [
      { sku: "SKU-10241", name: "نام کالا نمونه ۱", qty: 50, listPrice: 1_240_000, quoted: 1_168_000 },
    ],
    messages: [] as QuoteMessage[],
  },
];

export function findQuote(slug: string) {
  return quotes.find((q) => q.slug === slug);
}

// ---------------- لیست‌های خرید ----------------

export const savedLists = [
  {
    id: "L-1",
    slug: "weekly-branch-2",
    name: "سفارش هفتگی شعبهٔ ۲",
    items: 14,
    total: 42_300_000,
    updatedAt: "۲ روز پیش",
    shared: true,
    schedule: "هر شنبه",
    owner: "کاربر نمونه ۲",
  },
  {
    id: "L-2",
    slug: "fast-moving",
    name: "پرگردش‌ها",
    items: 8,
    total: 18_900_000,
    updatedAt: "۹ روز پیش",
    shared: true,
    schedule: null,
    owner: "کاربر نمونه ۱",
  },
  {
    id: "L-3",
    slug: "autumn-campaign",
    name: "کمپین پاییز",
    items: 5,
    total: 31_200_000,
    updatedAt: "۲۴ روز پیش",
    shared: false,
    schedule: null,
    owner: "کاربر نمونه ۱",
  },
];

// ---------------- سهمیه‌بندی ----------------

export const quotas = [
  {
    sku: "SKU-10502",
    name: "نام کالا نمونه ۴",
    period: "آبان ۱۴۰۴",
    allocated: 400,
    used: 268,
    dealers: 12,
  },
  {
    sku: "SKU-10241",
    name: "نام کالا نمونه ۱",
    period: "آبان ۱۴۰۴",
    allocated: 1_200,
    used: 1_150,
    dealers: 31,
  },
  {
    sku: "SKU-10388",
    name: "نام کالا نمونه ۲",
    period: "آبان ۱۴۰۴",
    allocated: 300,
    used: 300,
    dealers: 9,
  },
];

export const dealerQuotas = [
  { sku: "SKU-10502", name: "نام کالا نمونه ۴", allocated: 40, used: 24 },
  { sku: "SKU-10241", name: "نام کالا نمونه ۱", allocated: 100, used: 96 },
  { sku: "SKU-10388", name: "نام کالا نمونه ۲", allocated: 25, used: 25 },
];

/** Remaining monthly allocation for a SKU, or null when the SKU is unrestricted. */
export function quotaFor(sku: string) {
  const q = dealerQuotas.find((d) => d.sku === sku);
  return q ? { ...q, remaining: q.allocated - q.used } : null;
}

// ---------------- پاداش و تشویق ----------------

export const rebateTiers = [
  { from: 0, to: 300_000_000, rate: 0, label: "بدون پاداش" },
  { from: 300_000_000, to: 600_000_000, rate: 1.5, label: "پلهٔ ۱" },
  { from: 600_000_000, to: 1_000_000_000, rate: 3, label: "پلهٔ ۲" },
  { from: 1_000_000_000, to: null, rate: 4.5, label: "پلهٔ ۳" },
];

export const rebateStanding = {
  period: "پاییز ۱۴۰۴",
  endsIn: "۳۲ روز",
  volume: 512_000_000,
  currentTier: "پلهٔ ۱",
  currentRate: 1.5,
  accrued: 7_680_000,
  nextTier: "پلهٔ ۲",
  nextRate: 3,
  toNextTier: 88_000_000,
};

export const rebateHistory = [
  { period: "تابستان ۱۴۰۴", volume: 640_000_000, tier: "پلهٔ ۲", rate: 3, payout: 19_200_000, status: "پرداخت شد" as const, tone: "ok" as const },
  { period: "بهار ۱۴۰۴", volume: 410_000_000, tier: "پلهٔ ۱", rate: 1.5, payout: 6_150_000, status: "پرداخت شد" as const, tone: "ok" as const },
  { period: "زمستان ۱۴۰۳", volume: 280_000_000, tier: "—", rate: 0, payout: 0, status: "به پله نرسید" as const, tone: "default" as const },
];

export const rebatePrograms = [
  { name: "پاداش حجمی فصلی", type: "حجمی", basis: "جمع خرید فصل", tiers: 4, dealers: 84, status: "فعال", tone: "ok" as const },
  { name: "پاداش رشد سالانه", type: "رشدی", basis: "رشد نسبت به دورهٔ قبل", tiers: 3, dealers: 84, status: "فعال", tone: "ok" as const },
  { name: "پاداش ترکیب سبد", type: "ترکیبی", basis: "خرید از ۳ گروه کالا", tiers: 2, dealers: 20, status: "پیش‌نویس", tone: "warn" as const },
];

// ---------------- گزارش ممیزی ----------------

export type AuditSeverity = "high" | "normal";

export const auditLog = [
  {
    at: "۳۰ آبان · ۱۱:۰۲",
    user: "کاربر شرکت ۳",
    role: "مالی",
    action: "آزادسازی بلاک اعتباری",
    target: "نمایندگی فارس · سفارش ۱۴۰۴-۰۸۲۹",
    reason: "تأیید تلفنی مدیر فروش، چک ضمانت دریافت شد",
    severity: "high" as AuditSeverity,
    ip: "10.0.4.21",
  },
  {
    at: "۳۰ آبان · ۰۹:۴۸",
    user: "کاربر شرکت ۱",
    role: "مدیر فروش",
    action: "تأیید تخفیف خارج از سقف",
    target: "سفارش ۱۴۰۴-۰۸۲۱ · ۱۲٪",
    reason: "رقابت با پیشنهاد رقیب در منطقه",
    severity: "high" as AuditSeverity,
    ip: "10.0.4.7",
  },
  {
    at: "۲۹ آبان · ۱۶:۳۰",
    user: "کاربر شرکت ۳",
    role: "مالی",
    action: "تغییر سقف اعتبار",
    target: "نمایندگی خراسان · ۹۹ → ۱۲۰ میلیون",
    reason: "بازبینی دوره‌ای بر اساس عملکرد ۶ ماه",
    severity: "high" as AuditSeverity,
    ip: "10.0.4.21",
  },
  {
    at: "۲۹ آبان · ۱۴:۰۵",
    user: "کاربر شرکت ۱",
    role: "مدیر فروش",
    action: "ویرایش لیست قیمت",
    target: "لیست آذر ۱۴۰۴ · ۱۲ ردیف",
    reason: null,
    severity: "normal" as AuditSeverity,
    ip: "10.0.4.7",
  },
  {
    at: "۲۹ آبان · ۱۱:۲۰",
    user: "کاربر شرکت ۲",
    role: "کارشناس فروش",
    action: "ثبت سفارش از طرف نماینده",
    target: "نمایندگی فارس · سفارش ۱۴۰۴-۰۸۲۹",
    reason: null,
    severity: "normal" as AuditSeverity,
    ip: "10.0.4.12",
  },
  {
    at: "۲۸ آبان · ۱۰:۱۵",
    user: "کاربر شرکت ۴",
    role: "انبار",
    action: "آزادسازی رزرو",
    target: "سفارش ۱۴۰۴-۰۸۲۱ · ۱۲ عدد",
    reason: "انقضای مهلت رزرو",
    severity: "normal" as AuditSeverity,
    ip: "10.0.9.3",
  },
];

// ---------------- اعلان‌ها ----------------

export const notificationEvents = [
  { key: "order_status", label: "تغییر وضعیت سفارش", sms: true, email: true, push: true, audience: "نماینده" },
  { key: "credit_block", label: "بلاک اعتباری", sms: true, email: true, push: true, audience: "نماینده + کارشناس" },
  { key: "due_reminder", label: "یادآوری سررسید", sms: true, email: false, push: true, audience: "مالک + حسابدار" },
  { key: "payment_result", label: "نتیجهٔ تأیید فیش", sms: true, email: false, push: true, audience: "نماینده" },
  { key: "new_notice", label: "بخشنامهٔ جدید", sms: false, email: true, push: true, audience: "بر اساس مخاطب بخشنامه" },
  { key: "reservation_release", label: "آزادسازی رزرو", sms: true, email: false, push: true, audience: "نماینده" },
  { key: "quota_low", label: "اتمام سهمیه", sms: false, email: true, push: true, audience: "نماینده" },
];

export const notificationLog = [
  { at: "۳۰ آبان · ۱۱:۰۵", event: "بلاک اعتباری", channel: "پیامک", to: "نمایندگی فارس", status: "تحویل شد", tone: "ok" as const },
  { at: "۳۰ آبان · ۰۹:۰۰", event: "یادآوری سررسید", channel: "پیامک", to: "۱۷ نماینده", status: "تحویل شد", tone: "ok" as const },
  { at: "۲۹ آبان · ۱۸:۳۰", event: "بخشنامهٔ جدید", channel: "ایمیل", to: "۸۴ نماینده", status: "۳ ناموفق", tone: "warn" as const },
  { at: "۲۹ آبان · ۱۲:۱۰", event: "نتیجهٔ تأیید فیش", channel: "پیامک", to: "نمایندگی گیلان", status: "تحویل شد", tone: "ok" as const },
];

export type InboxItem = {
  id: string;
  title: string;
  detail: string;
  at: string;
  href: string;
  read: boolean;
  tone: "ok" | "warn" | "stop" | "default";
};

export const portalInbox: InboxItem[] = [
  { id: "n1", title: "سفارش ۱۴۰۴-۰۸۳۰ در صف بررسی اعتبار", detail: "نتیجه تا ۴ ساعت کاری", at: "۲ ساعت پیش", href: "/portal/orders/1404-0830", read: false, tone: "warn" },
  { id: "n2", title: "قیمت پیشنهادی برای RFQ-۱۰۴ آماده است", detail: "اعتبار تا ۶ آذر", at: "دیروز", href: "/portal/quotes/RFQ-104", read: false, tone: "ok" },
  { id: "n3", title: "فاکتور INV-۹۸۷۰ سررسید گذشته دارد", detail: "۱۲٬۰۰۰٬۰۰۰ ریال · ۱۱ روز", at: "۲ روز پیش", href: "/portal/account/statement", read: false, tone: "stop" },
  { id: "n4", title: "سهمیهٔ کالای نمونه ۱ رو به اتمام است", detail: "۴ عدد از ۱۰۰ باقی مانده", at: "۳ روز پیش", href: "/portal/catalog", read: true, tone: "warn" },
  { id: "n5", title: "بخشنامهٔ تغییر لیست قیمت منتشر شد", detail: "نیازمند تأیید مطالعه", at: "۳ روز پیش", href: "/portal/notices", read: true, tone: "default" },
];

export const adminInbox: InboxItem[] = [
  { id: "a1", title: "۹ سفارش منتظر تأیید", detail: "۳ مورد بیش از ۲۴ ساعت", at: "الان", href: "/admin/approvals", read: false, tone: "stop" },
  { id: "a2", title: "صورتحساب INV-۹۹۵۵ در مودیان رد شد", detail: "شناسهٔ کالا/خدمت نامعتبر", at: "۱ ساعت پیش", href: "/admin/tax-invoices", read: false, tone: "stop" },
  { id: "a3", title: "استعلام قیمت جدید از نمایندگی فارس", detail: "RFQ-۱۰۳ · ۸۸ میلیون", at: "۳ ساعت پیش", href: "/admin/quotes/RFQ-103", read: false, tone: "warn" },
  { id: "a4", title: "همگام‌سازی موجودی با تأخیر انجام شد", detail: "۸ دقیقه تأخیر نسبت به برنامه", at: "دیروز", href: "/admin/sync", read: true, tone: "warn" },
];

// ---------------- همگام‌سازی ERP ----------------

export const syncJobs = [
  { entity: "کالاها", source: "سپیدار", lastRun: "امروز · ۰۸:۴۰", duration: "۱۲ ثانیه", records: 1_248, status: "موفق", tone: "ok" as const, errors: 0 },
  { entity: "موجودی", source: "سپیدار", lastRun: "امروز · ۰۹:۵۲", duration: "۴ ثانیه", records: 3_102, status: "موفق", tone: "ok" as const, errors: 0 },
  { entity: "لیست قیمت", source: "سپیدار", lastRun: "امروز · ۰۸:۴۱", duration: "۷ ثانیه", records: 1_248, status: "موفق", tone: "ok" as const, errors: 0 },
  { entity: "مانده حساب نمایندگان", source: "سپیدار", lastRun: "دیروز · ۲۳:۱۰", duration: "۳۱ ثانیه", records: 90, status: "با تأخیر", tone: "warn" as const, errors: 0 },
  { entity: "فاکتورها", source: "سپیدار", lastRun: "امروز · ۰۸:۴۵", duration: "۱۹ ثانیه", records: 412, status: "۲ خطا", tone: "stop" as const, errors: 2 },
];

export const syncErrors = [
  { at: "امروز · ۰۸:۴۵", entity: "فاکتورها", record: "INV-۹۹۵۵", message: "کد اقتصادی خریدار در مبدأ خالی است" },
  { at: "امروز · ۰۸:۴۵", entity: "فاکتورها", record: "INV-۹۹۶۱", message: "واحد سنجش ردیف ۲ با کاتالوگ مطابقت ندارد" },
];

// ---------------- گارانتی و سریال ----------------

export type WarrantyStatus = "active" | "expiring" | "expired" | "void";

export const warrantyStatusLabel: Record<WarrantyStatus, string> = {
  active: "معتبر",
  expiring: "نزدیک انقضا",
  expired: "منقضی",
  void: "ابطال شده",
};

export const warrantyStatusTone: Record<
  WarrantyStatus,
  "ok" | "warn" | "stop" | "default"
> = {
  active: "ok",
  expiring: "warn",
  expired: "stop",
  void: "default",
};

export const warranties = [
  { serial: "SN-4410293", product: "نام کالا نمونه ۴", dealer: "نمایندگی البرز", soldAt: "۲ آبان ۱۴۰۴", endUser: "مشتری نمونه ۱", expiresAt: "۲ آبان ۱۴۰۶", status: "active" as WarrantyStatus },
  { serial: "SN-4410294", product: "نام کالا نمونه ۴", dealer: "نمایندگی البرز", soldAt: "۲ آبان ۱۴۰۴", endUser: "مشتری نمونه ۲", expiresAt: "۲ آبان ۱۴۰۶", status: "active" as WarrantyStatus },
  { serial: "SN-3320118", product: "نام کالا نمونه ۱", dealer: "نمایندگی فارس", soldAt: "۱۹ آذر ۱۴۰۲", endUser: "مشتری نمونه ۳", expiresAt: "۱۹ آذر ۱۴۰۴", status: "expiring" as WarrantyStatus },
  { serial: "SN-3320119", product: "نام کالا نمونه ۱", dealer: "نمایندگی گیلان", soldAt: "۵ مهر ۱۴۰۱", endUser: "مشتری نمونه ۴", expiresAt: "۵ مهر ۱۴۰۳", status: "expired" as WarrantyStatus },
];

export type ServiceStatus = "received" | "diagnosing" | "repairing" | "done";

export const serviceStatusLabel: Record<ServiceStatus, string> = {
  received: "پذیرش شده",
  diagnosing: "در حال عیب‌یابی",
  repairing: "در حال تعمیر",
  done: "تحویل شده",
};

export const serviceRequests = [
  { id: "SR-۲۱۴", serial: "SN-3320118", product: "نام کالا نمونه ۱", dealer: "نمایندگی فارس", openedAt: "۲۵ آبان", issue: "قطع شدن حین کار", status: "diagnosing" as ServiceStatus, underWarranty: true },
  { id: "SR-۲۱۱", serial: "SN-4410293", product: "نام کالا نمونه ۴", dealer: "نمایندگی البرز", openedAt: "۲۰ آبان", issue: "صدای غیرعادی", status: "repairing" as ServiceStatus, underWarranty: true },
  { id: "SR-۲۰۵", serial: "SN-3320119", product: "نام کالا نمونه ۱", dealer: "نمایندگی گیلان", openedAt: "۱۱ آبان", issue: "آسیب فیزیکی", status: "done" as ServiceStatus, underWarranty: false },
];

// ---------------- شناسهٔ کالا/خدمت ----------------
// کد ۱۳ رقمی استاندارد که سامانهٔ مودیان برای هر ردیف صورتحساب می‌خواهد.

export const productTaxIds: Record<string, string> = {
  "SKU-10241": "۲۷۱۱۱۲۳۴۵۶۷۸۹",
  "SKU-10388": "۲۷۱۱۱۲۳۴۵۶۷۹۰",
  "SKU-10455": "۲۷۱۱۱۲۳۴۵۶۷۹۱",
  "SKU-10502": "۲۷۱۱۱۲۳۴۵۶۷۹۲",
  "SKU-10711": "",
};
