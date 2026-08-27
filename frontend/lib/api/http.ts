import { ApiError, BackendUnreachable } from "./errors";

export type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface RequestSpec {
  method?: Method;
  /** مسیر بدون پیشوند نسخه، مثل `portal/orders`. */
  path: string;
  query?: Record<string, string | number | boolean | null | undefined>;
  body?: unknown;
  /**
   * مسیرهایی که تکرارشان پول خرج می‌کند. بک‌اند بدون این هدر ۴۰۰ می‌دهد،
   * پس کلید اینجا ساخته می‌شود نه در صفحه — فراموش‌کردنش ممکن نباشد.
   */
  idempotent?: boolean;
  signal?: AbortSignal;
}

/** یک لایه انتقال: یا سمت سرور (کوکی دست‌چین) یا سمت مرورگر (proxy + CSRF). */
export type Transport = <T>(spec: RequestSpec) => Promise<T>;

export const API_PREFIX = "api/v1";

function buildUrl(
  base: string,
  path: string,
  query: RequestSpec["query"],
): string {
  const clean = path.replace(/^\/+/, "");
  const url = `${base.replace(/\/+$/, "")}/${API_PREFIX}/${clean}`;

  if (!query) return url;

  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") continue;
    search.set(key, String(value));
  }

  const qs = search.toString();
  return qs ? `${url}?${qs}` : url;
}

function newIdempotencyKey(): string {
  return globalThis.crypto?.randomUUID?.() ?? `k-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

interface Envelope {
  message?: unknown;
  code?: unknown;
  errors?: unknown;
}

async function readBody(response: Response): Promise<unknown> {
  if (response.status === 204 || response.headers.get("content-length") === "0") {
    return null;
  }

  const text = await response.text();
  if (text === "") return null;

  try {
    return JSON.parse(text);
  } catch {
    // لاراول در حالت debug گاهی HTML خطا برمی‌گرداند؛ متنش را دور نریز.
    return { message: text.slice(0, 500) };
  }
}

function toApiError(status: number, payload: unknown): ApiError {
  const envelope: Envelope = (payload ?? {}) as Envelope;

  const errors =
    envelope.errors && typeof envelope.errors === "object"
      ? (envelope.errors as Record<string, string[]>)
      : {};

  const message =
    typeof envelope.message === "string" && envelope.message !== ""
      ? envelope.message
      : defaultMessage(status);

  return new ApiError(status, message, {
    code: typeof envelope.code === "string" ? envelope.code : null,
    errors,
  });
}

function defaultMessage(status: number): string {
  switch (status) {
    case 401:
    case 419:
      return "نشست شما منقضی شده است؛ دوباره وارد شوید.";
    case 403:
      return "به این بخش دسترسی ندارید.";
    case 404:
      return "چیزی با این نشانی پیدا نشد.";
    case 429:
      return "تعداد تلاش‌ها زیاد بود؛ کمی بعد دوباره امتحان کنید.";
    default:
      return status >= 500
        ? "خطای سرور. اگر تکرار شد به پشتیبانی بگویید."
        : "درخواست انجام نشد.";
  }
}

export interface TransportOptions {
  baseUrl: string;
  /** هدرهای ثابت هر درخواست — کوکی نشست یا توکن CSRF. */
  headers?: () => Promise<HeadersInit> | HeadersInit;
  credentials?: RequestCredentials;
}

/**
 * هستهٔ مشترک هر دو لایهٔ انتقال. تنها جایی که fetch صدا زده می‌شود، تا
 * قالب خطا و هدرها یک بار تعریف شوند و در ده صفحه تکرار نشوند.
 */
export function makeTransport(options: TransportOptions): Transport {
  return async function call<T>(spec: RequestSpec): Promise<T> {
    const method = spec.method ?? "GET";
    const url = buildUrl(options.baseUrl, spec.path, spec.query);

    const headers = new Headers(await options.headers?.());
    headers.set("Accept", "application/json");
    // بدون این، لاراول به جای JSON یک redirect به صفحهٔ ورود می‌دهد.
    headers.set("X-Requested-With", "XMLHttpRequest");

    if (spec.body !== undefined) {
      headers.set("Content-Type", "application/json");
    }

    if (spec.idempotent) {
      headers.set("Idempotency-Key", newIdempotencyKey());
    }

    let response: Response;
    try {
      response = await fetch(url, {
        method,
        headers,
        body: spec.body === undefined ? undefined : JSON.stringify(spec.body),
        credentials: options.credentials,
        signal: spec.signal,
        // دادهٔ نماینده هرگز کش نمی‌شود: اعتبار و موجودی همین حالا معنا دارند.
        cache: "no-store",
      });
    } catch (cause) {
      throw new BackendUnreachable(url, cause);
    }

    const payload = await readBody(response);

    if (!response.ok) {
      throw toApiError(response.status, payload);
    }

    return payload as T;
  };
}
