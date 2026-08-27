import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Tabs } from "@/components/ui/Tabs";
import { Field, Input } from "@/components/ui/Field";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { Placeholder, Split } from "@/components/ui/Misc";
import { formatRial } from "@/lib/format";
import { receipts } from "@/lib/mock";

export const metadata: Metadata = { title: "فاکتور و پرداخت" };

function ReceiptsTab() {
  return (
    <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[2fr_1fr]">
      <Card padded={false}>
        <TableWrap>
          <Thead>
            <Tr>
              <Th>نماینده</Th>
              <Th>مبلغ</Th>
              <Th>تاریخ واریز</Th>
              <Th>بانک</Th>
              <Th>پیگیری</Th>
              <Th>تخصیص</Th>
              <Th>اقدام</Th>
            </Tr>
          </Thead>
          <Tbody>
            {receipts.map((r) => (
              <Tr key={r.dealer + r.amount}>
                <Td>{r.dealer}</Td>
                <Td numeric>{formatRial(r.amount)}</Td>
                <Td>{r.date}</Td>
                <Td>{r.bank}</Td>
                <Td className="font-mono">{r.ref ?? "—"}</Td>
                <Td className={r.invoice ? "font-mono" : ""}>{r.invoice ?? "تخصیص نشده"}</Td>
                <Td>
                  {r.ref ? (
                    <>
                      <Button size="sm" variant="primary">تأیید</Button>{" "}
                      <Button size="sm">رد</Button>
                    </>
                  ) : (
                    <Chip tone="stop">فاقد شمارهٔ پیگیری</Chip>
                  )}
                </Td>
              </Tr>
            ))}
          </Tbody>
        </TableWrap>
      </Card>
      <Card>
        <CardTitle>تصویر فیش انتخاب‌شده</CardTitle>
        <Placeholder height={230}>پیش‌نمایش تصویر با امکان بزرگ‌نمایی</Placeholder>
        <Field label="یادداشت مالی"><Input /></Field>
        <Split>
          <Button>رد با دلیل</Button>
          <Button variant="primary">تأیید و ثبت در دفتر</Button>
        </Split>
      </Card>
    </div>
  );
}

export default function InvoicesPage() {
  return (
    <>
      <PageHeader
        title="فاکتور و پرداخت"
        actions={
          <>
            <Button>خروجی برای حسابداری</Button>
            <Button variant="primary">ثبت پرداخت دستی</Button>
          </>
        }
      />
      <Tabs
        tabs={[
          { label: "تأیید فیش", badge: <Chip tone="stop">۶</Chip>, content: <ReceiptsTab /> },
          { label: "فاکتورها", content: <Card>فهرست فاکتورهای صادرشده</Card> },
          { label: "پرداخت‌ها", content: <Card>تاریخچهٔ پرداخت‌های تأییدشده</Card> },
          { label: "چک‌ها", content: <Card>چک‌های دریافتی و وضعیت وصول</Card> },
          { label: "مرجوعی و اعتبار", content: <Card>یادداشت‌های بستانکار ناشی از مرجوعی</Card> },
        ]}
      />
    </>
  );
}
