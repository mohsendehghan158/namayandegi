import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Stat } from "@/components/ui/Stat";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { FiltersBar, FilterPill, Pager } from "@/components/ui/Misc";
import { toPersianDigits } from "@/lib/format";
import { audit } from "@/lib/data/admin";

export const metadata: Metadata = { title: "گزارش ممیزی" };

/**
 * اقدام حساس یعنی چیزی که کنترل خودکار را دور می‌زند. همان‌هایی که در
 * بک‌اند `Reason` اجباری دارند.
 */
const sensitive = ["credit.release", "credit.limit", "order.cancel", "quote.price"];

export default async function AuditPage() {
  const entries = await audit();
  const highRisk = entries.filter((entry) =>
    sensitive.some((action) => entry.action.startsWith(action)),
  );
  const withoutReason = highRisk.filter((entry) => entry.reason === null);

  return (
    <>
      <PageHeader
        title="گزارش ممیزی"
        subtitle="هر اقدام حساس با کاربر، زمان و دلیل ثبت می‌شود و پاک‌شدنی نیست"
        actions={
          <>
            <Button>خروجی اکسل</Button>
            <Button>گزارش استثناها</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Stat
          label="اقدام حساس این هفته"
          value={toPersianDigits(highRisk.length)}
          detail="آزادسازی، سقف اعتبار، تخفیف"
        />
        <Stat
          label="آزادسازی بلاک"
          value={toPersianDigits(
            entries.filter((entry) => entry.action.startsWith("credit.release")).length,
          )}
          detail="مورد"
        />
        <Stat
          label="تغییر سقف اعتبار"
          value={toPersianDigits(
            entries.filter((entry) => entry.action.startsWith("credit.limit")).length,
          )}
          detail="مورد"
        />
        <Stat
          label="بدون دلیل ثبت‌شده"
          value={toPersianDigits(withoutReason.length)}
          detail="از اقدامات حساس"
        />
      </div>

      <Card className="border-warn bg-warn-soft">
        <CardTitle>اقدامات حساس نیازمند بازبینی</CardTitle>
        <span className="text-[12.5px] text-ink2">
          این‌ها اقداماتی هستند که کنترل خودکار را دور زده‌اند. بازبینی دوره‌ای
          آن‌ها بخشی از کنترل داخلی است، نه نشانهٔ تخلف.
        </span>
      </Card>

      <FiltersBar>
        <FilterPill>کاربر</FilterPill>
        <FilterPill>نقش</FilterPill>
        <FilterPill>نوع اقدام</FilterPill>
        <FilterPill>بازهٔ تاریخ</FilterPill>
        <Chip tone="stop">فقط اقدامات حساس</Chip>
      </FiltersBar>

      <TableWrap caption="تاریخچهٔ اقدامات کاربران">
        <Thead>
          <Tr>
            <Th>زمان</Th>
            <Th>کاربر</Th>
            <Th>اقدام</Th>
            <Th>موضوع</Th>
            <Th>دلیل ثبت‌شده</Th>
          </Tr>
        </Thead>
        <Tbody>
          {entries.map((e) => (
            <Tr key={e.id}>
              <Td className="font-mono text-[11px]">{e.at}</Td>
              <Td>{e.actor}</Td>
              <Td>
                <div className="flex items-center gap-2">
                  {highRisk.includes(e) && <Chip tone="stop">حساس</Chip>}
                  <span className="font-mono text-[11px]">{e.action}</span>
                </div>
              </Td>
              <Td className="whitespace-normal font-mono text-[11px]">{e.subject}</Td>
              <Td className="max-w-[36ch] whitespace-normal text-ink2">
                {e.reason ?? <span className="text-ink4">—</span>}
              </Td>
            </Tr>
          ))}
        </Tbody>
      </TableWrap>

      <Pager page={1} totalPages={1} summary={`${toPersianDigits(entries.length)} رویداد`} />
    </>
  );
}
