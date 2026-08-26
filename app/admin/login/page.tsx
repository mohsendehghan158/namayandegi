import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";

export const metadata: Metadata = { title: "ورود پرسنل شرکت" };

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-5 py-16">
      <div className="flex w-full max-w-[360px] flex-col gap-3.5">
        <span className="hatched mx-auto mb-2 block h-14 w-14 rounded-lg border border-dashed border-line" />
        <h2 className="m-0 text-center text-lg font-semibold text-ink">
          ورود پرسنل شرکت
        </h2>
        <Field label="نام کاربری">
          <Input />
        </Field>
        <Field label="رمز عبور">
          <Input type="password" />
        </Field>
        <Button variant="primary" href="/admin" className="w-full">
          ورود
        </Button>
        <p className="m-0 text-center text-[11.5px] text-ink3">
          پس از ورود، کد تأیید دو عاملی از شما پرسیده می‌شود.
        </p>
      </div>
    </div>
  );
}
