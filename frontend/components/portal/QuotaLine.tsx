import { Chip } from "@/components/ui/Chip";
import { ProgressBar } from "@/components/ui/Misc";
import { toPersianDigits } from "@/lib/format";
import { quotaFor } from "@/lib/mock-features";

/**
 * Remaining monthly allocation, shown on the product card itself. A dealer who
 * only finds out at checkout that their quota is spent has already wasted the
 * trip, so this sits next to the price.
 *
 * وقتی API سهمیه را می‌دهد، `remaining` پاس داده می‌شود؛ در حالت بدون
 * بک‌اند از دادهٔ نمونه خوانده می‌شود. سقف تخصیص در API نیست، پس نوار
 * پیشرفت فقط وقتی رسم می‌شود که واقعاً معلوم باشد.
 */
export function QuotaLine({
  sku,
  remaining,
}: {
  sku: string;
  remaining?: number | null;
}) {
  const mocked = quotaFor(sku);
  const quota =
    remaining === undefined || remaining === null
      ? mocked
      : { allocated: mocked?.allocated ?? 0, used: 0, remaining };

  if (!quota) return null;

  const usedPercent =
    quota.allocated > 0 ? Math.round((quota.used / quota.allocated) * 100) : 0;
  const exhausted = quota.remaining <= 0;
  const low =
    !exhausted && quota.allocated > 0 && quota.remaining <= quota.allocated * 0.15;

  return (
    <div className="flex flex-col gap-1 rounded-md border border-line2 bg-sub px-2.5 py-1.5">
      <div className="flex items-center justify-between text-[11.5px]">
        <span className="text-ink3">سهمیهٔ این ماه</span>
        {exhausted ? (
          <Chip tone="stop">تمام شد</Chip>
        ) : (
          <span className={low ? "text-warn" : "text-ink2"}>
            <span className="num">{toPersianDigits(quota.remaining)}</span>
            {quota.allocated > 0 && (
              <>
                {" از "}
                <span className="num">{toPersianDigits(quota.allocated)}</span>
              </>
            )}
          </span>
        )}
      </div>
      {quota.allocated > 0 && (
        <ProgressBar percent={usedPercent} label={`مصرف سهمیهٔ ${sku}`} />
      )}
      {exhausted && (
        <span className="text-[10.5px] text-ink3">
          برای سهمیهٔ بیشتر با کارشناس فروش خود تماس بگیرید.
        </span>
      )}
    </div>
  );
}
