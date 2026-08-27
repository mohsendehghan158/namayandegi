"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { Split, HLine } from "@/components/ui/Misc";
import { ApiError, BackendUnreachable, api, primeCsrf } from "@/lib/api/client";

function message(cause: unknown, fallback: string): string {
  if (cause instanceof ApiError) {
    return Object.values(cause.fieldErrors())[0] ?? cause.message;
  }

  if (cause instanceof BackendUnreachable) return "بک‌اند در دسترس نیست.";

  return fallback;
}

/**
 * ثبت گارانتی برای مشتری نهایی.
 *
 * تاریخ فروش پرسیده نمی‌شود: بک‌اند لحظهٔ ثبت را مبدأ می‌گیرد و مدت
 * گارانتی را از خود سریال می‌خواند، پس دو مبدأ متفاوت به وجود نمی‌آید.
 */
export function RegisterWarrantyForm() {
  const router = useRouter();
  const [serial, setSerial] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setDone(null);

    try {
      await primeCsrf();
      const { data } = await api.portal.warranty.register({
        serial: serial.trim(),
        customer_name: name.trim(),
        customer_phone: phone.trim(),
      });

      setDone(`ثبت شد. اعتبار گارانتی تا ${data.expires_at ?? "—"}.`);
      setSerial("");
      setName("");
      setPhone("");
      router.refresh();
    } catch (cause) {
      setError(message(cause, "ثبت گارانتی انجام نشد."));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3.5">
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <Field label="شمارهٔ سریال" hint="روی بدنهٔ کالا یا جعبه">
          <Input
            dir="ltr"
            className="font-mono"
            placeholder="SN-…"
            required
            value={serial}
            onChange={(event) => setSerial(event.target.value)}
          />
        </Field>
        <Field label="نام مشتری">
          <Input
            placeholder="نام و نام خانوادگی"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
        <Field label="موبایل مشتری">
          <Input
            dir="ltr"
            placeholder="۰۹…"
            required
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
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
        <HLine />
        <Button type="submit" variant="primary" disabled={pending}>
          {pending ? "در حال ثبت…" : "ثبت گارانتی"}
        </Button>
      </Split>
    </form>
  );
}

/** درخواست تعمیر. شمول گارانتی را بک‌اند تعیین می‌کند، نه این فرم. */
export function RepairRequestForm() {
  const router = useRouter();
  const [serial, setSerial] = useState("");
  const [fault, setFault] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const tooShort = fault.trim().length < 10;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setDone(null);

    try {
      await primeCsrf();
      const { data } = await api.portal.warranty.requestRepair({
        serial: serial.trim(),
        fault_description: fault.trim(),
      });

      setDone(
        `شمارهٔ پیگیری ${data.reference} — ${
          data.under_warranty ? "شامل گارانتی است." : "خارج از گارانتی است."
        }`,
      );
      setSerial("");
      setFault("");
      router.refresh();
    } catch (cause) {
      setError(message(cause, "ثبت درخواست انجام نشد."));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3.5">
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <Field label="شمارهٔ سریال">
          <Input
            dir="ltr"
            className="font-mono"
            placeholder="SN-…"
            required
            value={serial}
            onChange={(event) => setSerial(event.target.value)}
          />
        </Field>
      </div>

      <Field label="شرح ایراد" hint="حداقل ۱۰ نویسه — در چه شرایطی اتفاق می‌افتد؟">
        <Textarea
          required
          value={fault}
          onChange={(event) => setFault(event.target.value)}
        />
      </Field>

      {error && (
        <p role="alert" className="m-0 text-[11.5px] text-stop">
          {error}
        </p>
      )}
      {done && <p className="m-0 text-[11.5px] text-ok">{done}</p>}

      <Split>
        <HLine />
        <Button type="submit" variant="primary" disabled={pending || tooShort}>
          {pending ? "در حال ثبت…" : "ثبت درخواست"}
        </Button>
      </Split>
    </form>
  );
}
