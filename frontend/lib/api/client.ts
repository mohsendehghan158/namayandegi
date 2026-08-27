"use client";

import { browserOrigin } from "./config";
import { endpoints } from "./endpoints";
import { makeTransport } from "./http";

/**
 * توکن CSRF از کوکی‌ای که خود لاراول گذاشته. httpOnly نیست، دقیقاً برای
 * همین کار. رمزگذاری URL دارد چون Symfony کوکی را encode می‌کند.
 */
function xsrfToken(): string | null {
  const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]*)/);

  return match ? decodeURIComponent(match[1]) : null;
}

/**
 * لایهٔ انتقال مرورگر: هم‌ریشه از راه rewrite، پس کوکی نشست خودبه‌خود
 * همراه می‌رود و فقط هدر CSRF می‌ماند.
 */
const transport = makeTransport({
  baseUrl: browserOrigin(),
  credentials: "same-origin",
  headers: (): Record<string, string> => {
    const token = xsrfToken();

    return token === null ? {} : { "X-XSRF-TOKEN": token };
  },
});

export const api = endpoints(transport);

/**
 * لاراول توکن CSRF را همراه پاسخ هر درخواستِ باحالت می‌گذارد، ولی اولین
 * کنشِ صفحه ممکن است پیش از هر پاسخی رخ دهد. این مسیر فقط کوکی را می‌کارد.
 */
export async function primeCsrf(): Promise<void> {
  if (xsrfToken() !== null) return;

  await fetch("/sanctum/csrf-cookie", {
    credentials: "same-origin",
    headers: { Accept: "application/json" },
  }).catch(() => undefined);
}

export { ApiError, BackendUnreachable } from "./errors";
