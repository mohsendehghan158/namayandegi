"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Textarea } from "@/components/ui/Field";
import { ApiError, api, primeCsrf } from "@/lib/api/client";

/**
 * لغو سفارش، با دلیل.
 *
 * دلیل اینجا هم اجباری است چون در بک‌اند اجباری است: `CancelOrder` یک
 * `Reason` می‌گیرد که کمتر از ۱۰ نویسه را نمی‌پذیرد. فرم همان قاعده را
 * پیش از رفت‌وبرگشت شبکه نشان می‌دهد.
 */
export function CancelOrderButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tooShort = reason.trim().length < 10;

  if (!open) {
    return (
      <Button size="sm" onClick={() => setOpen(true)}>
        درخواست لغو سفارش
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <Field label="دلیل لغو" hint="حداقل ۱۰ نویسه — در گزارش ممیزی ثبت می‌شود.">
        <Textarea
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          disabled={pending}
        />
      </Field>

      {error && (
        <p role="alert" className="m-0 text-[11.5px] text-stop">
          {error}
        </p>
      )}

      <div className="flex gap-2">
        <Button
          size="sm"
          variant="primary"
          disabled={pending || tooShort}
          onClick={async () => {
            setPending(true);
            setError(null);
            try {
              await primeCsrf();
              await api.portal.orders.cancel(orderId, reason.trim());
              setOpen(false);
              router.refresh();
            } catch (cause) {
              setError(
                cause instanceof ApiError ? cause.message : "لغو سفارش انجام نشد.",
              );
            } finally {
              setPending(false);
            }
          }}
        >
          {pending ? "در حال ارسال…" : "تأیید لغو"}
        </Button>
        <Button size="sm" disabled={pending} onClick={() => setOpen(false)}>
          انصراف
        </Button>
      </div>
    </div>
  );
}
