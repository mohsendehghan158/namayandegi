/** ریشهٔ بک‌اند برای فراخوانی‌های سمت سرور (کانتینر به کانتینر). */
export function backendOrigin(): string {
  return process.env.BACKEND_URL ?? "http://127.0.0.1:8000";
}

/**
 * از مرورگر همیشه هم‌ریشه صدا زده می‌شود: `next.config.ts` مسیر `/api` را
 * به بک‌اند rewrite می‌کند. این تنها راهی است که کوکی نشست بدون
 * SameSite=None و بدون CORS کار می‌کند.
 */
export function browserOrigin(): string {
  return "";
}

export type DataSource = "api" | "mock";

/**
 * منبع داده. پیش‌فرض `api` است؛ `mock` برای وقتی که فرانت بدون بک‌اند
 * اجرا می‌شود — همان چیزی که پیش‌نمایش ایستا رویش ساخته می‌شود.
 */
export function dataSource(): DataSource {
  if (process.env.STATIC_DEMO === "1") return "mock";

  return process.env.NEXT_PUBLIC_DATA_SOURCE === "mock" ? "mock" : "api";
}

/**
 * آیا اجازه هست وقتی بک‌اند خاموش است دادهٔ نمونه نشان داده شود؟
 *
 * فقط در توسعه. در production این کار یعنی نماینده عدد ساختگی می‌بیند و
 * فکر می‌کند اعتبارش آزاد است — آن خطا باید بالا بیاید، نه پنهان شود.
 */
export function mayFallBackToMock(): boolean {
  return dataSource() === "mock" || process.env.NODE_ENV !== "production";
}
