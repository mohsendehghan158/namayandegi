/** خطای API با همان چیزی که بک‌اند واقعاً فرستاده — نه یک Error خالی. */
export class ApiError extends Error {
  readonly status: number;
  /** کد نمادین بک‌اند، مثل `below_floor` یا `sayad_unavailable`. */
  readonly code: string | null;
  /** خطاهای اعتبارسنجی لاراول: نام فیلد ← فهرست پیام‌ها. */
  readonly errors: Record<string, string[]>;

  constructor(
    status: number,
    message: string,
    options: { code?: string | null; errors?: Record<string, string[]> } = {},
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = options.code ?? null;
    this.errors = options.errors ?? {};
  }

  get unauthenticated() {
    return this.status === 401 || this.status === 419;
  }

  get forbidden() {
    return this.status === 403;
  }

  get validation() {
    return this.status === 422;
  }

  /** اولین پیام هر فیلد — همان چیزی که کنار input نشان داده می‌شود. */
  fieldErrors(): Record<string, string> {
    return Object.fromEntries(
      Object.entries(this.errors).map(([field, messages]) => [field, messages[0]]),
    );
  }
}

/**
 * بک‌اند خاموش است یا در دسترس نیست. جدا از ApiError نگه داشته می‌شود چون
 * تنها خطایی است که لایهٔ داده اجازه دارد در توسعه از رویش رد شود.
 */
export class BackendUnreachable extends Error {
  constructor(
    readonly url: string,
    readonly cause: unknown,
  ) {
    super(`بک‌اند در ${url} پاسخ نداد.`);
    this.name = "BackendUnreachable";
  }
}
