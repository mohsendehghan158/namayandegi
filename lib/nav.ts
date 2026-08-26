export type NavItem = { label: string; href: string; badge?: string };
export type NavGroup = { label?: string; items: NavItem[] };

export const portalNav: NavGroup[] = [
  { items: [{ label: "داشبورد", href: "/portal" }] },
  {
    label: "خرید",
    items: [
      { label: "کاتالوگ کالا", href: "/portal/catalog" },
      { label: "سفارش سریع", href: "/portal/quick-order" },
      { label: "لیست‌های خرید", href: "/portal/lists" },
      { label: "سبد خرید", href: "/portal/cart", badge: "۷" },
      { label: "سفارش‌های من", href: "/portal/orders" },
      { label: "استعلام قیمت", href: "/portal/quotes", badge: "۱" },
      { label: "پیش‌فاکتورها", href: "/portal/proforma" },
      { label: "مرجوعی", href: "/portal/returns" },
    ],
  },
  {
    label: "مالی",
    items: [
      { label: "کارت حساب", href: "/portal/account/statement" },
      { label: "ثبت پرداخت", href: "/portal/account/pay" },
      { label: "چک‌های من", href: "/portal/account/checks" },
    ],
  },
  {
    label: "خدمات",
    items: [
      { label: "گارانتی و تعمیرات", href: "/portal/warranty" },
      { label: "باشگاه پاداش", href: "/portal/rewards" },
    ],
  },
  {
    label: "ارتباط",
    items: [
      { label: "بخشنامه‌ها", href: "/portal/notices", badge: "۲" },
      { label: "کتابخانه", href: "/portal/library" },
    ],
  },
  {
    label: "نمایندگی من",
    items: [
      { label: "پروفایل", href: "/portal/profile" },
      { label: "کاربران", href: "/portal/users" },
    ],
  },
];

export const adminNav: NavGroup[] = [
  { items: [{ label: "داشبورد", href: "/admin" }] },
  {
    label: "فروش",
    items: [
      { label: "کارتابل تأیید", href: "/admin/approvals", badge: "۹" },
      { label: "سفارش‌ها", href: "/admin/orders" },
      { label: "استعلام‌های قیمت", href: "/admin/quotes", badge: "۱" },
      { label: "حواله و ارسال", href: "/admin/shipping" },
    ],
  },
  {
    label: "شبکهٔ نمایندگان",
    items: [
      { label: "نمایندگان", href: "/admin/dealers" },
      { label: "درخواست‌های نمایندگی", href: "/admin/dealer-requests", badge: "۴" },
      { label: "پاداش و تشویق", href: "/admin/rebates" },
      { label: "بخشنامه‌ها", href: "/admin/notices" },
    ],
  },
  {
    label: "کالا و قیمت",
    items: [
      { label: "کالاها", href: "/admin/products" },
      { label: "قیمت و تخفیف", href: "/admin/pricing" },
      { label: "موجودی و رزرو", href: "/admin/inventory" },
      { label: "سهمیه‌بندی", href: "/admin/quotas" },
    ],
  },
  {
    label: "مالی",
    items: [
      { label: "فاکتور و پرداخت", href: "/admin/invoices", badge: "۶" },
      { label: "سامانه مودیان", href: "/admin/tax-invoices", badge: "۱" },
      { label: "اعتبار و بلاک‌ها", href: "/admin/credit" },
      { label: "مغایرت‌گیری", href: "/admin/reconciliation" },
    ],
  },
  {
    label: "خدمات پس از فروش",
    items: [{ label: "گارانتی و سریال", href: "/admin/warranty" }],
  },
  {
    label: "سیستم",
    items: [
      { label: "گزارش‌ها", href: "/admin/reports" },
      { label: "همگام‌سازی", href: "/admin/sync" },
      { label: "اعلان‌ها", href: "/admin/notifications" },
      { label: "گزارش ممیزی", href: "/admin/audit" },
      { label: "کاربران و نقش‌ها", href: "/admin/users" },
    ],
  },
];
