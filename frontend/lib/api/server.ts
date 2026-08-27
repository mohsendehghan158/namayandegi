import "server-only";
import { headers } from "next/headers";
import { backendOrigin, dataSource } from "./config";
import { endpoints } from "./endpoints";
import { makeTransport } from "./http";

/**
 * لایهٔ انتقال سمت سرور.
 *
 * دو هدر لازم است، نه یکی:
 *
 * - `cookie` — هدر خامِ درخواست ورودی، دست‌نخورده. عمداً از
 *   `cookies().toString()` استفاده نمی‌شود: آن مقدارها را دوباره
 *   URL-encode می‌کند و کوکی نشستِ رمزشدهٔ لاراول با یک `=` تبدیل‌شده به
 *   `%3D` دیگر رمزگشایی نمی‌شود — نتیجه ۴۰۱ است با کوکی کاملاً درست.
 * - `origin` — سنکتوم نشست را فقط وقتی باز می‌کند که درخواست «از فرانت»
 *   بیاید، و این را از روی Origin/Referer تشخیص می‌دهد. مرورگر خودش
 *   می‌فرستدش؛ fetch سرور به سرور نه. بدون این، همه‌چیز ۴۰۱ می‌شود در
 *   حالی که کوکی درست است — و دنبال جای اشتباه می‌گردید.
 *
 * مبدأ از خودِ درخواست ورودی خوانده می‌شود، پس همان چیزی است که مرورگر
 * دیده و باید در `SANCTUM_STATEFUL_DOMAINS` باشد.
 */
function frontendOrigin(incoming: Headers): string | null {
  const origin = incoming.get("origin");
  if (origin !== null) return origin;

  const host = incoming.get("host");
  if (host === null) return null;

  const protocol = incoming.get("x-forwarded-proto") ?? "http";

  return `${protocol}://${host}`;
}

const transport = makeTransport({
  baseUrl: backendOrigin(),
  headers: async (): Promise<Record<string, string>> => {
    // در حالت mock هرگز به اینجا نمی‌رسیم؛ خواندن هدرها صفحه را داینامیک
    // می‌کند و خروجی ایستا را می‌شکند.
    if (dataSource() === "mock") return {};

    const incoming = await headers();
    const sent: Record<string, string> = {};

    const cookie = incoming.get("cookie");
    if (cookie !== null && cookie !== "") sent.cookie = cookie;

    const origin = frontendOrigin(incoming);
    if (origin !== null) sent.origin = origin;

    return sent;
  },
});

export const api = endpoints(transport);

export { ApiError, BackendUnreachable } from "./errors";
export type { Api } from "./endpoints";
