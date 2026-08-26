export type NavItem = { label: string; href: string; badge?: string };
export type NavGroup = { label?: string; items: NavItem[] };

export const portalNav: NavGroup[] = [
  { items: [{ label: "داشبورد", href: "/portal" }] },
  {
    label: "خرید",
    items: [
      { label: "کاتالوگ کالا", href: "/portal/catalog" },
      { label: "سفارش سریع", href: "/portal/quick-order" },
      { label: "سبد خرید", href: "/portal/cart", badge: "۷" },
      { label: "سفارش‌های من", href: "/portal/orders" },
      { label: "پیش‌فاکتورها", href: "/portal/proforma" },
      { label: "مرجوعی", href: "/portal/returns" },
    ],
  },
  {
    label: "مالی",
    items: [
      { label: "کارت حساب", href: "/portal/account/statement" },
      { label: "ثبت پرداخت", href: "/portal/account/pay" },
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
      { label: "حواله و ارسال", href: "/admin/shipping" },
    ],
  },
  {
    label: "شبکهٔ نمایندگان",
    items: [
      { label: "نمایندگان", href: "/admin/dealers" },
      { label: "درخواست‌های نمایندگی", href: "/admin/dealer-requests", badge: "۴" },
      { label: "بخشنامه‌ها", href: "/admin/notices" },
    ],
  },
  {
    label: "کالا و قیمت",
    items: [
      { label: "کالاها", href: "/admin/products" },
      { label: "قیمت و تخفیف", href: "/admin/pricing" },
      { label: "موجودی و رزرو", href: "/admin/inventory" },
    ],
  },
  {
    label: "مالی",
    items: [
      { label: "فاکتور و پرداخت", href: "/admin/invoices", badge: "۶" },
      { label: "اعتبار و بلاک‌ها", href: "/admin/credit" },
      { label: "مغایرت‌گیری", href: "/admin/reconciliation" },
    ],
  },
  {
    label: "سیستم",
    items: [
      { label: "گزارش‌ها", href: "/admin/reports" },
      { label: "کاربران و نقش‌ها", href: "/admin/users" },
    ],
  },
];
