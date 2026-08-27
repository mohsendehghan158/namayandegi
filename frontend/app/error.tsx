"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper p-6">
      <div className="flex max-w-md flex-col items-center gap-3 text-center">
        <span className="font-mono text-[11px] tracking-widest text-stop uppercase">
          خطا
        </span>
        <h1 className="m-0 text-xl font-semibold text-ink">
          این صفحه بارگذاری نشد
        </h1>
        <p className="m-0 text-[13px] text-ink3">
          مشکلی در نمایش این بخش پیش آمد. یک بار دیگر تلاش کنید؛ اگر تکرار شد،
          کد خطا را به پشتیبانی بدهید.
        </p>
        {error.digest && (
          <code className="rounded border border-line bg-sub px-2 py-1 font-mono text-[11px] text-ink3">
            {error.digest}
          </code>
        )}
        <button
          type="button"
          onClick={reset}
          className="mt-2 cursor-pointer rounded-md border border-invert bg-invert px-3.5 py-1.5 text-[12.5px] text-invert-fg hover:opacity-90"
        >
          تلاش دوباره
        </button>
      </div>
    </div>
  );
}
