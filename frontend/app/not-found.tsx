import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper p-6">
      <div className="flex max-w-md flex-col items-center gap-3 text-center">
        <span className="font-mono text-[11px] tracking-widest text-ink4 uppercase">
          404
        </span>
        <h1 className="m-0 text-xl font-semibold text-ink">صفحه پیدا نشد</h1>
        <p className="m-0 text-[13px] text-ink3">
          نشانی‌ای که باز کردید وجود ندارد، یا موردی که دنبالش بودید حذف شده است.
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          <Link
            href="/portal"
            className="rounded-md border border-invert bg-invert px-3.5 py-1.5 text-[12.5px] text-invert-fg hover:opacity-90"
          >
            پرتال نماینده
          </Link>
          <Link
            href="/admin"
            className="rounded-md border border-line bg-frame px-3.5 py-1.5 text-[12.5px] text-ink2 hover:bg-sub"
          >
            پنل شرکت
          </Link>
        </div>
      </div>
    </div>
  );
}
