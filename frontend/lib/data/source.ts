import "server-only";
import { dataSource, mayFallBackToMock } from "@/lib/api/config";
import { ApiError, BackendUnreachable } from "@/lib/api/errors";

/**
 * پلی که صفحه‌ها از رویش رد می‌شوند.
 *
 * سه حالت، و هر سه عمدی‌اند:
 *
 * - `NEXT_PUBLIC_DATA_SOURCE=mock` (یا ساخت پیش‌نمایش ایستا): اصلاً به
 *   شبکه دست نمی‌زند. فرانت بدون بک‌اند کامل کار می‌کند.
 * - بک‌اند خاموش در توسعه: هشدار در ترمینال و دادهٔ نمونه. کسی که فقط
 *   روی UI کار می‌کند نباید مجبور به بالا آوردن PostgreSQL شود.
 * - بک‌اند خاموش در production: خطا بالا می‌آید. نماینده‌ای که «اعتبار
 *   آزاد» ساختگی ببیند و سفارش بدهد، بدترین حالت ممکن است.
 *
 * ۴۰۱ هرگز اینجا بلعیده نمی‌شود؛ می‌رود بالا تا layout به صفحهٔ ورود ببرد.
 */
export async function read<T>(fetcher: () => Promise<T>, fallback: T): Promise<T> {
  if (dataSource() === "mock") return fallback;

  try {
    return await fetcher();
  } catch (error) {
    if (error instanceof BackendUnreachable && mayFallBackToMock()) {
      warnOnce(error.message);
      return fallback;
    }

    // ۴۰۴ روی یک منبع مشخص یعنی «نیست»، نه «خراب است».
    if (error instanceof ApiError && error.status === 404) {
      return fallback;
    }

    throw error;
  }
}

/** مثل `read`، ولی نبودِ منبع را به null تبدیل می‌کند تا صفحه notFound بدهد. */
export async function readOptional<T>(
  fetcher: () => Promise<T>,
  fallback: T | null,
): Promise<T | null> {
  return read<T | null>(fetcher, fallback);
}

const warned = new Set<string>();

function warnOnce(message: string): void {
  if (warned.has(message)) return;

  warned.add(message);
  console.warn(`[data] ${message} دادهٔ نمونه نشان داده می‌شود.`);
}
