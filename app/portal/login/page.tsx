import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { HLine } from "@/components/ui/Misc";

export const metadata: Metadata = { title: "ورود نمایندگان" };

export default function PortalLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-5 py-16">
      <div className="flex w-full max-w-[360px] flex-col gap-3.5">
        <span className="hatched mx-auto mb-2 block h-14 w-14 rounded-lg border border-dashed border-line" />
        <h2 className="m-0 text-center text-lg font-semibold text-ink">
          ورود نمایندگان
        </h2>
        <Field label="شمارهٔ موبایل ثبت‌شده">
          <Input dir="ltr" placeholder="0912 000 0000" className="text-center" />
        </Field>
        <Button variant="primary" href="/portal" className="w-full">
          ارسال کد یکبارمصرف
        </Button>
        <div className="flex items-center gap-2.5">
          <HLine />
          <span className="text-[11.5px] text-ink4">یا</span>
          <HLine />
        </div>
        <Button href="/portal" className="w-full">
          ورود با نام کاربری و رمز
        </Button>
        <div className="flex justify-center pt-1">
          <Link
            href="#"
            className="rounded-md border border-dashed border-line px-2.5 py-1 text-[11.5px] text-ink4 hover:text-ink3"
          >
            درخواست نمایندگی جدید
          </Link>
        </div>
      </div>
    </div>
  );
}
