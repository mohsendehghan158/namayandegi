import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { TableWrap, Thead, Tbody, Tr, Th, Td, LinkRow } from "@/components/ui/Table";
import { Split, HLine } from "@/components/ui/Misc";
import { formatRial } from "@/lib/format";
import { quotes, quoteStatusLabel, quoteStatusTone } from "@/lib/mock-features";

export const metadata: Metadata = { title: "استعلام قیمت" };

export default function QuotesPage() {
  return (
    <>
      <PageHeader
        title="استعلام قیمت"
        subtitle="برای سفارش‌های بزرگ یا خارج از لیست قیمت، قبل از ثبت سفارش قیمت بگیرید"
      />

      <TableWrap caption="استعلام‌های قیمت شما">
        <Thead>
          <Tr>
            <Th>شماره</Th>
            <Th>تاریخ</Th>
            <Th>اقلام</Th>
            <Th>مبلغ درخواستی</Th>
            <Th>مبلغ پیشنهادی</Th>
            <Th>اعتبار تا</Th>
            <Th>وضعیت</Th>
            <Th></Th>
          </Tr>
        </Thead>
        <Tbody>
          {quotes.map((q) => (
            <LinkRow key={q.slug} href={`/portal/quotes/${q.slug}`}>
              <Td className="font-mono">{q.id}</Td>
              <Td>{q.createdAt}</Td>
              <Td numeric>{q.lines.length}</Td>
              <Td numeric>{formatRial(q.requestedTotal)}</Td>
              <Td numeric>{q.quotedTotal ? formatRial(q.quotedTotal) : "—"}</Td>
              <Td>{q.validUntil ?? "—"}</Td>
              <Td>
                <Chip tone={quoteStatusTone[q.status]}>
                  {quoteStatusLabel[q.status]}
                </Chip>
              </Td>
              <Td>›</Td>
            </LinkRow>
          ))}
        </Tbody>
      </TableWrap>

      <Card>
        <CardTitle>استعلام جدید</CardTitle>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <Field label="کالا">
            <Select defaultValue="">
              <option value="" disabled>
                انتخاب از کاتالوگ
              </option>
              <option>نام کالا نمونه ۴ — SKU-10502</option>
              <option>نام کالا نمونه ۱ — SKU-10241</option>
            </Select>
          </Field>
          <Field label="تعداد">
            <Input type="number" min={1} placeholder="۱۲۰" />
          </Field>
          <Field label="تاریخ نیاز">
            <Input placeholder="۱۵ آذر ۱۴۰۴" />
          </Field>
        </div>
        <Field
          label="توضیح برای کارشناس"
          hint="هرچه دلیل درخواست روشن‌تر باشد، قیمت‌گذاری سریع‌تر انجام می‌شود."
        >
          <Textarea placeholder="مثلاً: پروژهٔ یک مشتری سازمانی، تحویل در دو نوبت" />
        </Field>
        <Split>
          <HLine />
          <Button>افزودن ردیف دیگر</Button>
          <Button variant="primary">ارسال استعلام</Button>
        </Split>
      </Card>
    </>
  );
}
