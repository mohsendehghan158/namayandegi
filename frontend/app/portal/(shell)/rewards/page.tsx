import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Stat } from "@/components/ui/Stat";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { ProgressBar, KV } from "@/components/ui/Misc";
import { formatRial, toPersianDigits } from "@/lib/format";
import { rebateHistory } from "@/lib/mock-features";
import { rewards } from "@/lib/data/portal";

export const metadata: Metadata = { title: "باشگاه پاداش" };

export default async function RewardsPage() {
  const s = await rewards();

  // پله‌ها از خود بک‌اند می‌آیند، پس مرز پلهٔ فعلی هم از همان‌جا خوانده
  // می‌شود؛ عدد ثابت در فرانت با هر تغییر نردبان غلط می‌شد.
  const target = s.gapToNext === null ? s.volume : s.volume + s.gapToNext;
  const tierStart =
    [...s.tiers].reverse().find((tier) => s.volume >= tier.from)?.from ?? 0;
  const progress =
    target <= tierStart
      ? 100
      : Math.max(0, Math.min(100, Math.round(((s.volume - tierStart) / (target - tierStart)) * 100)));

  const nextRate = s.tiers.find((tier) => tier.label === s.nextTier)?.percent ?? 0;

  return (
    <>
      <PageHeader
        title="باشگاه پاداش"
        subtitle={`دورهٔ ${s.period}`}
      />

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Stat label="خرید این دوره" value={formatRial(s.volume)} detail="ریال" />
        <Stat
          label="پلهٔ فعلی"
          value={s.currentTier ?? "نرسیده"}
          detail={`نرخ ${toPersianDigits(s.currentRate ?? 0)}٪`}
        />
        <Stat
          label="پاداش تعلق‌گرفته"
          value={formatRial(s.accrued)}
          detail="ریال · تسویه پایان دوره"
        />
        <Stat
          label="تا پلهٔ بعد"
          value={s.gapToNext === null ? "—" : formatRial(s.gapToNext)}
          detail={s.nextTier === null ? "بالاترین پله" : `ریال تا ${s.nextTier}`}
        />
      </div>

      <Card>
        <CardTitle
          right={
            s.nextTier === null
              ? "بالاترین پله"
              : `${toPersianDigits(progress)}٪ تا ${s.nextTier}`
          }
        >
          پیشرفت شما
        </CardTitle>
        <ProgressBar
          percent={progress}
          label={s.nextTier === null ? "پیشرفت دوره" : `پیشرفت تا ${s.nextTier}`}
        />
        {s.nextTier !== null && s.gapToNext !== null && (
          <>
            <p className="m-0 text-[12.5px] text-ink2">
              با {formatRial(s.gapToNext)} ریال خرید بیشتر تا پایان دوره، نرخ پاداش شما
              از {toPersianDigits(s.currentRate ?? 0)}٪ به {toPersianDigits(nextRate)}٪
              می‌رسد — و این نرخ به <b>کل خرید دوره</b> تعلق می‌گیرد، نه فقط مبلغ مازاد.
            </p>
            <KV
              label="پاداش تخمینی در صورت رسیدن به پلهٔ بعد"
              value={formatRial(s.upliftAtNext ?? target * (nextRate / 100))}
            />
          </>
        )}
      </Card>

      <Card>
        <CardTitle>پله‌های پاداش</CardTitle>
        <TableWrap caption="پله‌های پاداش حجمی">
          <Thead>
            <Tr>
              <Th>پله</Th>
              <Th>از</Th>
              <Th>تا</Th>
              <Th>نرخ پاداش</Th>
              <Th>وضعیت شما</Th>
            </Tr>
          </Thead>
          <Tbody>
            {s.tiers.map((t, index) => {
              const reached = s.volume >= t.from;
              const current = t.label === s.currentTier;
              const to = s.tiers[index + 1]?.from ?? null;
              return (
                <Tr key={t.label}>
                  <Td>{t.label}</Td>
                  <Td numeric>{formatRial(t.from)}</Td>
                  <Td numeric={to !== null}>{to === null ? "به بالا" : formatRial(to)}</Td>
                  <Td numeric>{toPersianDigits(t.percent)}٪</Td>
                  <Td>
                    {current ? (
                      <Chip tone="ok">پلهٔ فعلی</Chip>
                    ) : reached ? (
                      <Chip>رد شده</Chip>
                    ) : (
                      <Chip tone="default">نرسیده</Chip>
                    )}
                  </Td>
                </Tr>
              );
            })}
          </Tbody>
        </TableWrap>
      </Card>

      <Card>
        <CardTitle>تاریخچهٔ پاداش</CardTitle>
        <TableWrap caption="پاداش دوره‌های گذشته">
          <Thead>
            <Tr>
              <Th>دوره</Th>
              <Th>حجم خرید</Th>
              <Th>پله</Th>
              <Th>نرخ</Th>
              <Th>پاداش</Th>
              <Th>وضعیت</Th>
            </Tr>
          </Thead>
          <Tbody>
            {rebateHistory.map((h) => (
              <Tr key={h.period}>
                <Td>{h.period}</Td>
                <Td numeric>{formatRial(h.volume)}</Td>
                <Td>{h.tier}</Td>
                <Td numeric>{toPersianDigits(h.rate)}٪</Td>
                <Td numeric>{formatRial(h.payout)}</Td>
                <Td>
                  <Chip tone={h.tone}>{h.status}</Chip>
                </Td>
              </Tr>
            ))}
          </Tbody>
        </TableWrap>
      </Card>
    </>
  );
}
