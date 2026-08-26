import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Stat } from "@/components/ui/Stat";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { ProgressBar, KV } from "@/components/ui/Misc";
import { formatRial, toPersianDigits } from "@/lib/format";
import { rebateTiers, rebateStanding, rebateHistory } from "@/lib/mock-features";

export const metadata: Metadata = { title: "باشگاه پاداش" };

export default function RewardsPage() {
  const s = rebateStanding;
  const tierStart = 300_000_000;
  const tierEnd = 600_000_000;
  const progress = Math.round(
    ((s.volume - tierStart) / (tierEnd - tierStart)) * 100
  );

  return (
    <>
      <PageHeader
        title="باشگاه پاداش"
        subtitle={`دورهٔ ${s.period} · ${s.endsIn} تا پایان دوره`}
      />

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Stat label="خرید این دوره" value={formatRial(s.volume)} detail="ریال" />
        <Stat
          label="پلهٔ فعلی"
          value={s.currentTier}
          detail={`نرخ ${toPersianDigits(s.currentRate)}٪`}
        />
        <Stat
          label="پاداش تعلق‌گرفته"
          value={formatRial(s.accrued)}
          detail="ریال · تسویه پایان دوره"
        />
        <Stat
          label="تا پلهٔ بعد"
          value={formatRial(s.toNextTier)}
          detail={`ریال تا ${s.nextTier}`}
        />
      </div>

      <Card>
        <CardTitle right={`${toPersianDigits(progress)}٪ تا ${s.nextTier}`}>
          پیشرفت شما
        </CardTitle>
        <ProgressBar percent={progress} label={`پیشرفت تا ${s.nextTier}`} />
        <p className="m-0 text-[12.5px] text-ink2">
          با {formatRial(s.toNextTier)} ریال خرید بیشتر تا پایان دوره، نرخ پاداش
          شما از {toPersianDigits(s.currentRate)}٪ به {toPersianDigits(s.nextRate)}٪
          می‌رسد — و این نرخ به <b>کل خرید دوره</b> تعلق می‌گیرد، نه فقط مبلغ
          مازاد.
        </p>
        <KV
          label="پاداش تخمینی در صورت رسیدن به پلهٔ بعد"
          value={formatRial((s.volume + s.toNextTier) * (s.nextRate / 100))}
        />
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
            {rebateTiers.map((t) => {
              const reached = s.volume >= t.from;
              const current = t.label === s.currentTier;
              return (
                <Tr key={t.label}>
                  <Td>{t.label}</Td>
                  <Td numeric>{formatRial(t.from)}</Td>
                  <Td numeric={t.to !== null}>
                    {t.to ? formatRial(t.to) : "به بالا"}
                  </Td>
                  <Td numeric>{toPersianDigits(t.rate)}٪</Td>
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
