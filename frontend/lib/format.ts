const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export function toPersianDigits(value: number | string): string {
  return String(value).replace(/[0-9]/g, (d) => persianDigits[Number(d)]);
}

export function formatNumber(value: number): string {
  const rounded = Math.round(value);
  const sign = rounded < 0 ? "−" : "";
  const formatted = new Intl.NumberFormat("en-US").format(Math.abs(rounded));
  return sign + toPersianDigits(formatted).replace(/,/g, "٬");
}

export function formatRial(value: number): string {
  return formatNumber(value);
}

/**
 * تاریخ‌های API همه ISO و UTC هستند. تبدیل به تقویم هجری شمسی اینجا
 * انجام می‌شود و فقط اینجا — بک‌اند عمداً هیچ رشتهٔ قالب‌بندی‌شده‌ای
 * نمی‌فرستد.
 */
const dayMonth = new Intl.DateTimeFormat("fa-IR", { day: "numeric", month: "long" });
const fullDate = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "long",
  day: "numeric",
});
const numericDate = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const dateTime = new Intl.DateTimeFormat("fa-IR", {
  month: "long",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function parse(value: string | null | undefined): Date | null {
  if (!value) return null;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** «۳۰ آبان» — برای ستون تاریخ جدول‌ها. */
export function formatDate(value: string | null | undefined, fallback = "—"): string {
  const date = parse(value);
  return date === null ? fallback : dayMonth.format(date);
}

/** «۳۰ آبان ۱۴۰۴» — برای صفحات جزئیات. */
export function formatLongDate(value: string | null | undefined, fallback = "—"): string {
  const date = parse(value);
  return date === null ? fallback : fullDate.format(date);
}

/** «۱۴۰۴/۰۸/۳۰» — جایی که ستون باید هم‌عرض بماند. */
export function formatShortDate(value: string | null | undefined, fallback = "—"): string {
  const date = parse(value);
  return date === null ? fallback : numericDate.format(date);
}

/** «۳۰ آبان ۱۴:۲۰» — خط زمانی و ممیزی. */
export function formatDateTime(value: string | null | undefined, fallback = "—"): string {
  const date = parse(value);
  return date === null ? fallback : dateTime.format(date);
}

/** شمارهٔ سفارش/فاکتور: ارقام فارسی، بقیه دست‌نخورده. */
export function formatRef(value: string | number | null | undefined, fallback = "—"): string {
  if (value === null || value === undefined || value === "") return fallback;
  return toPersianDigits(value);
}
