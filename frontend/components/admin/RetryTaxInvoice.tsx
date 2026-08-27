"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { api, primeCsrf } from "@/lib/api/client";

/**
 * سند رد شده را دوباره به صف مودیان می‌گذارد.
 *
 * ارسال داخل چرخهٔ درخواست انجام نمی‌شود: بک‌اند فقط وضعیت را به
 * «در صف» برمی‌گرداند و job با backoff نمایی تخلیه‌اش می‌کند.
 */
export function RetryTaxInvoice({ invoiceId }: { invoiceId: number | null }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  if (invoiceId === null) return null;

  return (
    <Button
      size="sm"
      variant="primary"
      disabled={pending || done}
      onClick={async () => {
        setPending(true);
        try {
          await primeCsrf();
          await api.admin.taxInvoices.retry(invoiceId);
          setDone(true);
          router.refresh();
        } finally {
          setPending(false);
        }
      }}
    >
      {done ? "به صف رفت" : pending ? "…" : "ارسال مجدد"}
    </Button>
  );
}
