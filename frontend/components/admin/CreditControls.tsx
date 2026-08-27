"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { Split } from "@/components/ui/Misc";
import { ApiError, api, primeCsrf } from "@/lib/api/client";

/**
 * دو کنش اعتباری کارشناس مالی.
 *
 * هر دو در بک‌اند `Reason` می‌گیرند — نه اختیاری، نه nullable — چون همان
 * چیزی است که سه ماه بعد در گزارش ممیزی خوانده می‌شود. فرم همان حداقل
 * ۱۰ نویسه را همین‌جا اعمال می‌کند.
 */
export function CreditControls({
  dealerId,
  currentLimit,
  blocked,
}: {
  dealerId: number | null;
  currentLimit: number;
  blocked: boolean;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"none" | "limit" | "release">("none");
  const [limit, setLimit] = useState(String(currentLimit));
  const [reason, setReason] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // بدون شناسهٔ عددی (حالت دادهٔ نمونه) این کنش‌ها جایی برای رفتن ندارند.
  if (dealerId === null) {
    return (
      <Split>
        <span className="text-[11.5px] text-ink3">
          تغییر سقف و آزادسازی بلاک با بک‌اند فعال در دسترس است.
        </span>
      </Split>
    );
  }

  const tooShort = reason.trim().length < 10;

  async function run(action: () => Promise<unknown>) {
    setPending(true);
    setError(null);
    try {
      await primeCsrf();
      await action();
      setMode("none");
      setReason("");
      router.refresh();
    } catch (cause) {
      setError(
        cause instanceof ApiError
          ? (Object.values(cause.fieldErrors())[0] ?? cause.message)
          : "انجام نشد.",
      );
    } finally {
      setPending(false);
    }
  }

  if (mode === "none") {
    return (
      <Split>
        <Button size="sm" onClick={() => setMode("limit")}>
          تغییر سقف
        </Button>
        {blocked && (
          <Button size="sm" onClick={() => setMode("release")}>
            آزادسازی بلاک
          </Button>
        )}
      </Split>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {mode === "limit" && (
        <Field label="سقف اعتبار جدید (ریال)">
          <Input
            dir="ltr"
            inputMode="numeric"
            value={limit}
            onChange={(event) => setLimit(event.target.value.replace(/\D/g, ""))}
          />
        </Field>
      )}

      <Field label="دلیل" hint="حداقل ۱۰ نویسه — در گزارش ممیزی ثبت می‌شود.">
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
          disabled={pending || tooShort}
          onClick={() =>
            run(() =>
              mode === "limit"
                ? api.admin.credit.setLimit(dealerId, Number(limit), reason.trim())
                : api.admin.credit.releaseBlock(dealerId, reason.trim()),
            )
          }
        >
          {pending ? "در حال ثبت…" : "ثبت"}
        </Button>
        <Button size="sm" disabled={pending} onClick={() => setMode("none")}>
          انصراف
        </Button>
      </Split>
    </div>
  );
}
