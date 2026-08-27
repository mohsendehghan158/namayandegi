import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "ورود نمایندگان" };

export default function PortalLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-5 py-16">
      <div className="flex w-full max-w-[360px] flex-col gap-3.5">
        <span className="hatched mx-auto mb-2 block h-14 w-14 rounded-lg border border-dashed border-line" />
        <h2 className="m-0 text-center text-lg font-semibold text-ink">
          ورود نمایندگان
        </h2>

        <LoginForm redirectTo="/portal" />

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
