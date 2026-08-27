"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { ApiError, BackendUnreachable, api, primeCsrf } from "@/lib/api/client";

/**
 * ورود واقعی: `POST /api/v1/login` روی همان ریشه (rewrite)، کوکی نشست
 * می‌آید و بعد `router.refresh()` تا layoutهای سرور کاربر تازه را ببینند.
 */
export function LoginForm({
  redirectTo,
  staff = false,
}: {
  redirectTo: string;
  staff?: boolean;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setFieldErrors({});

    try {
      await primeCsrf();
      const { data: user } = await api.auth.login({ email, password });

      if (staff && !user.is_staff) {
        setError("این حساب دسترسی پنل شرکت را ندارد.");
        return;
      }

      if (!staff && user.dealer === undefined) {
        setError("این حساب به هیچ نمایندگی وصل نیست.");
        return;
      }

      router.replace(redirectTo);
      router.refresh();
    } catch (cause) {
      if (cause instanceof ApiError) {
        setFieldErrors(cause.fieldErrors());
        setError(cause.validation ? null : cause.message);
      } else if (cause instanceof BackendUnreachable) {
        setError("بک‌اند در دسترس نیست. `npm run dev:backend` را اجرا کنید.");
      } else {
        setError("ورود انجام نشد.");
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex w-full flex-col gap-3.5">
      <Field label="ایمیل" hint={fieldErrors.email}>
        <Input
          dir="ltr"
          type="email"
          name="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={fieldErrors.email !== undefined}
        />
      </Field>

      <Field label="رمز عبور" hint={fieldErrors.password}>
        <Input
          dir="ltr"
          type="password"
          name="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-invalid={fieldErrors.password !== undefined}
        />
      </Field>

      {error && (
        <p role="alert" className="m-0 text-[11.5px] text-stop">
          {error}
        </p>
      )}

      <Button type="submit" variant="primary" className="w-full" disabled={pending}>
        {pending ? "در حال ورود…" : "ورود"}
      </Button>
    </form>
  );
}
