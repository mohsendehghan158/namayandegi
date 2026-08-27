import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Stat } from "@/components/ui/Stat";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { formatRial } from "@/lib/format";
import { reconciliation } from "@/lib/mock";

export const metadata: Metadata = { title: "مغایرت‌گیری" };

export default function ReconciliationPage() {
  return (
    <>
      <PageHeader
        title="مغایرت‌گیری با حسابداری"
        subtitle="آخرین تطبیق: ۲۸ آبان ۱۴۰۴"
        actions={
          <>
            <Button>بارگذاری فایل حسابداری</Button>
            <Button variant="primary">اجرای تطبیق</Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <Stat label="مطابق" value="۷۸" detail="نماینده" />
        <Stat label="مغایر" value="۶" detail="نیازمند بررسی" />
        <Stat label="جمع اختلاف" value="۳٫۲" detail="میلیون ریال" />
      </div>

      <TableWrap>
        <Thead>
          <Tr>
            <Th>نماینده</Th>
            <Th>مانده در این سیستم</Th>
            <Th>مانده در حسابداری</Th>
            <Th>اختلاف</Th>
            <Th>علت محتمل</Th>
            <Th>اقدام</Th>
          </Tr>
        </Thead>
        <Tbody>
          {reconciliation.map((r) => (
            <Tr key={r.dealer}>
              <Td>{r.dealer}</Td>
              <Td numeric>{formatRial(r.system)}</Td>
              <Td numeric>{formatRial(r.accounting)}</Td>
              <Td numeric>{formatRial(r.diff)}</Td>
              <Td>{r.reason}</Td>
              <Td>
                {r.diff === 0 ? (
                  <Chip tone="ok">مطابق</Chip>
                ) : r.diff > 0 ? (
                  <Button size="sm">بررسی</Button>
                ) : (
                  <Button size="sm">ثبت پرداخت</Button>
                )}
              </Td>
            </Tr>
          ))}
        </Tbody>
      </TableWrap>
    </>
  );
}
