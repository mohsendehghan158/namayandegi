import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Stat } from "@/components/ui/Stat";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { FiltersBar, FilterPill, Pager } from "@/components/ui/Misc";
import { toPersianDigits } from "@/lib/format";
import { auditLog } from "@/lib/mock-features";

export const metadata: Metadata = { title: "گزارش ممیزی" };

export default function AuditPage() {
  const highRisk = auditLog.filter((e) => e.severity === "high");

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
        <Stat label="آزادسازی بلاک" value="۱" detail="۱۲ میلیون ریال" />
        <Stat label="تخفیف خارج از سقف" value="۱" detail="۱۲٪" />
        <Stat label="بدون دلیل ثبت‌شده" value="۰" detail="از اقدامات حساس" />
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
            <Th>نقش</Th>
            <Th>اقدام</Th>
            <Th>موضوع</Th>
            <Th>دلیل ثبت‌شده</Th>
            <Th>نشانی</Th>
          </Tr>
        </Thead>
        <Tbody>
          {auditLog.map((e, i) => (
            <Tr key={i}>
              <Td className="font-mono text-[11px]">{e.at}</Td>
              <Td>{e.user}</Td>
              <Td>{e.role}</Td>
              <Td>
                <div className="flex items-center gap-2">
                  {e.severity === "high" && <Chip tone="stop">حساس</Chip>}
                  {e.action}
                </div>
              </Td>
              <Td className="whitespace-normal">{e.target}</Td>
              <Td className="max-w-[36ch] whitespace-normal text-ink2">
                {e.reason ?? <span className="text-ink4">—</span>}
              </Td>
              <Td className="font-mono text-[11px] text-ink3">{e.ip}</Td>
            </Tr>
          ))}
        </Tbody>
      </TableWrap>

      <Pager page={1} totalPages={12} summary="۱ تا ۶ از ۷۱" />
    </>
  );
}
