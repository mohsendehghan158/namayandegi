import type { Metadata } from "next";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = { title: "سفارش ثبت شد" };

export default function OrderConfirmationPage() {
  return (
    <>
      <h2 className="m-0 text-[17px] font-semibold text-ink">سفارش ثبت شد</h2>
      <Card className="items-center gap-3 p-10 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full border border-dashed border-line text-xl">
          ✓
        </span>
        <h3 className="m-0 text-base">
          شمارهٔ سفارش: <span className="font-mono">۱۴۰۴-۰۸۳۰</span>
        </h3>
        <p className="m-0 max-w-[46ch] text-[12.5px] text-ink3">
          سفارش شما در صف «بررسی اعتبار» قرار گرفت. نتیجه تا حداکثر ۴ ساعت کاری پیامک می‌شود.
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-2.5">
          <Button variant="primary" href="/portal/orders/1404-0830">
            پیگیری سفارش
          </Button>
          <Button href="/portal/catalog">ادامهٔ خرید</Button>
          <Button>دانلود پیش‌فاکتور</Button>
        </div>
      </Card>
    </>
  );
}
