import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Field, Input, Select } from "@/components/ui/Field";
import { Tabs } from "@/components/ui/Tabs";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { Rows, Row } from "@/components/ui/Rows";
import { Placeholder, Split, HLine } from "@/components/ui/Misc";
import { formatRial } from "@/lib/format";

export const metadata: Metadata = { title: "ثبت پرداخت" };

function ReceiptForm() {
  return (
    <Card>
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <Field label="مبلغ (ریال)">
          <Input defaultValue="12,000,000" dir="ltr" />
        </Field>
        <Field label="تاریخ واریز">
          <Select>
            <option>۳۰ آبان ۱۴۰۴</option>
          </Select>
        </Field>
        <Field label="بانک">
          <Select>
            <option>انتخاب کنید</option>
          </Select>
        </Field>
        <Field label="شمارهٔ پیگیری">
          <Input />
        </Field>
      </div>
      <Field label="تخصیص به فاکتور">
        <TableWrap>
          <Thead>
            <Tr>
              <Th></Th>
              <Th>فاکتور</Th>
              <Th>سررسید</Th>
              <Th>مانده</Th>
              <Th>مبلغ تخصیص</Th>
            </Tr>
          </Thead>
          <Tbody>
            <Tr>
              <Td><input type="checkbox" defaultChecked /></Td>
              <Td className="font-mono">INV-۹۸۷۰</Td>
              <Td>۱۹ آبان</Td>
              <Td numeric>{formatRial(12_000_000)}</Td>
              <Td><Input defaultValue="12,000,000" dir="ltr" className="w-28" /></Td>
            </Tr>
            <Tr>
              <Td><input type="checkbox" /></Td>
              <Td className="font-mono">INV-۹۹۱۲</Td>
              <Td>۲ آذر</Td>
              <Td numeric>{formatRial(77_050_000)}</Td>
              <Td><Input defaultValue="0" dir="ltr" className="w-28" /></Td>
            </Tr>
          </Tbody>
        </TableWrap>
      </Field>
      <Field label="تصویر فیش">
        <Placeholder height={90}>آپلود تصویر یا PDF — حداکثر ۵ مگابایت</Placeholder>
      </Field>
      <Split>
        <HLine />
        <Button>انصراف</Button>
        <Button variant="primary">ثبت و ارسال برای تأیید</Button>
      </Split>
    </Card>
  );
}

export default function PayPage() {
  return (
    <>
      <PageHeader
        title="ثبت پرداخت"
        subtitle="پس از تأیید واحد مالی در حساب شما اعمال می‌شود"
      />
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[2fr_1fr]">
        <Tabs
          tabs={[
            { label: "فیش واریزی", content: <ReceiptForm /> },
            { label: "درگاه بانکی", content: <Card><Placeholder height={120}>اتصال به درگاه پرداخت</Placeholder></Card> },
            { label: "چک", content: <Card><Placeholder height={120}>ثبت مشخصات چک</Placeholder></Card> },
          ]}
        />
        <Card muted>
          <CardTitle>پرداخت‌های در انتظار تأیید</CardTitle>
          <Rows>
            <Row title={`${formatRial(25_000_000)} ریال`} subtitle="۲۷ آبان · فیش بانکی" end={<Chip tone="warn">در انتظار مالی</Chip>} />
            <Row title={`${formatRial(50_000_000)} ریال`} subtitle="۲۸ مهر · فیش بانکی" end={<Chip tone="ok">تأیید شد</Chip>} />
          </Rows>
        </Card>
      </div>
    </>
  );
}
