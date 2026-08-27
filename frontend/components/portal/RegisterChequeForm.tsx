"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { Split, HLine } from "@/components/ui/Misc";
import { ApiError, BackendUnreachable, api, primeCsrf } from "@/lib/api/client";

/**
 * ثبت چک با شناسهٔ صیاد.
 *
 * مبلغ، بانک و سررسید از خود کاربر پرسیده نمی‌شوند: بک‌اند شناسه را از
 * صیاد استعلام می‌کند و همان‌ها را می‌نویسد. پرسیدنشان یعنی دو نسخهٔ
 * حقیقت که روزی با هم نمی‌خوانند.
 */
export function RegisterChequeForm() {
  const router = useRouter();
  const [sayadId, setSayadId] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const invalid = !/^\d{16}$/.test(sayadId);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setDone(null);

    try {
      await primeCsrf();
      const { data } = await api.portal.cheques.register(sayadId);

      setDone(
        data.blocked
          ? "چک ثبت شد، ولی استعلام صیاد آن را مسدود گزارش کرد."
          : "چک ثبت شد و استعلام صیاد بی‌اشکال بود.",
      );
      setSayadId("");
      router.refresh();
    } catch (cause) {
      if (cause instanceof ApiError) {
        // سرویس صیاد بالا نیست؛ این خطای کاربر نیست و باید همین را بگوید.
        setError(
          cause.code === "sayad_unavailable"
            ? "سامانهٔ صیاد الان پاسخ نمی‌دهد؛ کمی بعد دوباره تلاش کنید."
            : (Object.values(cause.fieldErrors())[0] ?? cause.message),
        );
      } else if (cause instanceof BackendUnreachable) {
        setError("بک‌اند در دسترس نیست.");
      } else {
        setError("ثبت چک انجام نشد.");
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3.5">
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <Field
          label="شناسهٔ ۱۶ رقمی صیاد"
          hint="روی برگهٔ چک، بالای شمارهٔ سریال"
        >
          <Input
            inputMode="numeric"
            dir="ltr"
            maxLength={16}
            placeholder="۱۶ رقم"
            value={sayadId}
            onChange={(event) => setSayadId(event.target.value.replace(/\D/g, ""))}
          />
        </Field>
      </div>

      {error && (
        <p role="alert" className="m-0 text-[11.5px] text-stop">
          {error}
        </p>
      )}
      {done && <p className="m-0 text-[11.5px] text-ok">{done}</p>}

      <Split>
        <span className="text-[11.5px] text-ink3">
          مبلغ، بانک و سررسید از استعلام صیاد خوانده می‌شود. پس از ثبت، چک باید در
          اپلیکیشن بانکی خودتان هم تأیید شود تا انتقال کامل شود.
        </span>
        <HLine />
        <Button type="submit" variant="primary" disabled={pending || invalid}>
          {pending ? "در حال استعلام…" : "ثبت و استعلام از صیاد"}
        </Button>
      </Split>
    </form>
  );
}
