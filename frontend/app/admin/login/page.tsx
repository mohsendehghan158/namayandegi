import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "ورود پرسنل شرکت" };

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-5 py-16">
      <div className="flex w-full max-w-[360px] flex-col gap-3.5">
        <span className="hatched mx-auto mb-2 block h-14 w-14 rounded-lg border border-dashed border-line" />
        <h2 className="m-0 text-center text-lg font-semibold text-ink">
          ورود پرسنل شرکت
        </h2>

        <LoginForm redirectTo="/admin" staff />
      </div>
    </div>
  );
}
