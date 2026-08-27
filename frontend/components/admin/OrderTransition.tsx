"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Select, Textarea } from "@/components/ui/Field";
import { Split } from "@/components/ui/Misc";
import { ApiError, api, primeCsrf } from "@/lib/api/client";

/**
 * تغییر وضعیت سفارش.
 *
 * گزینه‌ها از `allowed_transitions` می‌آیند — یعنی از ماشین حالت خود
 * بک‌اند. فهرست ثابت روی فرانت یعنی دکمه‌ای که فشارش خطای ۴۲۲ می‌دهد.
 */
export function OrderTransition({
  orderId,
  allowed,
}: {
  orderId: string;
  allowed: Array<{ value: string; label: string }>;
}) {
  const router = useRouter();
  const [to, setTo] = useState("");
  const [reason, setReason] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (allowed.length === 0) {
    return (
      <span className="text-[11.5px] text-ink3">
        از این وضعیت، انتقال دیگری تعریف نشده است.
      </span>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <Field label="وضعیت بعدی">
        <Select value={to} onChange={(event) => setTo(event.target.value)}>
          <option value="" disabled>
            انتخاب کنید
          </option>
          {allowed.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="دلیل" hint="اختیاری، ولی در خط زمانی سفارش می‌ماند.">
        <Textarea value={reason} onChange={(event) => setReason(event.target.value)} />
      </Field>

      {error && (
        <p role="alert" className="m-0 text-[11.5px] text-stop">
          {error}
        </p>
      )}

      <Split>
        <Button
          size="sm"
          variant="primary"
          disabled={pending || to === ""}
          onClick={async () => {
            setPending(true);
            setError(null);
            try {
              await primeCsrf();
              await api.admin.orders.transition(orderId, to, reason.trim() || undefined);
              setReason("");
              setTo("");
              router.refresh();
            } catch (cause) {
              setError(
                cause instanceof ApiError ? cause.message : "تغییر وضعیت انجام نشد.",
              );
            } finally {
              setPending(false);
            }
          }}
        >
          {pending ? "در حال ثبت…" : "ثبت وضعیت"}
        </Button>
      </Split>
    </div>
  );
}
