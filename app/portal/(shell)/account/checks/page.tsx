import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Field, Input, Select } from "@/components/ui/Field";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { Stat } from "@/components/ui/Stat";
import { Split, HLine } from "@/components/ui/Misc";
import { formatRial } from "@/lib/format";
import { checks, checkStatusLabel, checkStatusTone } from "@/lib/mock-features";

export const metadata: Metadata = { title: "چک‌های من" };

export default function ChecksPage() {
  const mine = checks.filter((c) => c.dealer === "نمایندگی البرز");
  const inFlight = mine
    .filter((c) => c.status !== "cashed" && c.status !== "bounced")
    .reduce((sum, c) => sum + c.amount, 0);

  return (
    <>
      <PageHeader
        title="چک‌های من"
        subtitle="چک‌های ثبت‌شده در سامانهٔ صیاد و وضعیت وصول آن‌ها"
        actions={<Button variant="primary">ثبت چک جدید</Button>}
      />

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-3">
        <Stat label="چک در جریان" value={formatRial(inFlight)} detail="ریال" />
        <Stat label="تعداد چک باز" value="۲" detail="فقره" />
        <Stat label="نزدیک‌ترین سررسید" value="۱۵ آذر" detail="۲۵٬۰۰۰٬۰۰۰ ریال" />
      </div>

      <TableWrap caption="چک‌های ثبت‌شده">
        <Thead>
          <Tr>
            <Th>شناسهٔ صیاد</Th>
            <Th>بانک</Th>
            <Th>مبلغ</Th>
            <Th>سررسید</Th>
            <Th>وضعیت</Th>
            <Th></Th>
          </Tr>
        </Thead>
        <Tbody>
          {mine.map((c) => (
            <Tr key={c.sayadId}>
              <Td className="num">{c.sayadId}</Td>
              <Td>{c.bank}</Td>
              <Td numeric>{formatRial(c.amount)}</Td>
              <Td>{c.dueDate}</Td>
              <Td>
                <Chip tone={checkStatusTone[c.status]}>
                  {checkStatusLabel[c.status]}
                </Chip>
              </Td>
              <Td>
                <Button size="sm">استعلام وضعیت</Button>
              </Td>
            </Tr>
          ))}
        </Tbody>
      </TableWrap>

      <Card>
        <CardTitle>ثبت چک در سامانهٔ صیاد</CardTitle>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <Field
            label="شناسهٔ ۱۶ رقمی صیاد"
            hint="روی برگهٔ چک، بالای شمارهٔ سریال"
          >
            <Input inputMode="numeric" dir="ltr" placeholder="۱۶ رقم" />
          </Field>
          <Field label="بانک">
            <Select defaultValue="">
              <option value="" disabled>
                انتخاب کنید
              </option>
              <option>بانک نمونه</option>
            </Select>
          </Field>
          <Field label="مبلغ (ریال)">
            <Input dir="ltr" placeholder="25,000,000" />
          </Field>
          <Field label="تاریخ سررسید">
            <Input placeholder="۱۵ آذر ۱۴۰۴" />
          </Field>
        </div>
        <Split>
          <span className="text-[11.5px] text-ink3">
            پس از ثبت، چک باید در اپلیکیشن بانکی خودتان هم تأیید شود تا انتقال
            کامل شود.
          </span>
          <HLine />
          <Button variant="primary">ثبت و ارسال به صیاد</Button>
        </Split>
      </Card>
    </>
  );
}
