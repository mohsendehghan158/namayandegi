import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper p-6">
      <div className="w-full max-w-xl">
        <div className="mb-8 text-center">
          <span className="hatched mx-auto mb-4 block h-14 w-14 rounded-lg border border-dashed border-line" />
          <h1 className="m-0 text-xl font-semibold text-ink">سامانه نمایندگان</h1>
          <p className="mt-1.5 text-sm text-ink3">
            پرتال خرید نمایندگان و پنل مدیریت شرکت
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Link
            href="/portal"
            className="flex flex-col gap-1.5 rounded-xl border border-line bg-frame p-5 text-start transition-colors hover:border-ink3"
          >
            <span className="text-[15px] font-semibold text-ink">پرتال نماینده</span>
            <span className="text-xs text-ink3">
              خرید، سفارش‌ها، کارت حساب و ارتباطات
            </span>
          </Link>
          <Link
            href="/admin"
            className="flex flex-col gap-1.5 rounded-xl border border-line bg-frame p-5 text-start transition-colors hover:border-ink3"
          >
            <span className="text-[15px] font-semibold text-ink">پنل شرکت</span>
            <span className="text-xs text-ink3">
              فروش، شبکهٔ نمایندگان، مالی و گزارش‌ها
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
