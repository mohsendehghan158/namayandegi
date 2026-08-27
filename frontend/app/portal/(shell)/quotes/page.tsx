import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { TableWrap, Thead, Tbody, Tr, Th, Td, LinkRow } from "@/components/ui/Table";
import { Split, HLine } from "@/components/ui/Misc";
import { EmptyState } from "@/components/ui/Misc";
import { formatRial } from "@/lib/format";
import { portalQuotes } from "@/lib/data/portal";

export const metadata: Metadata = { title: "استعلام قیمت" };

/** رنگ وضعیت از روی کد بک‌اند، نه برچسب فارسی‌اش. */
const tone: Record<string, "ok" | "warn" | "stop" | "default"> = {
  open: "warn",
  quoted: "ok",
  countered: "warn",
  accepted: "ok",
  rejected: "stop",
  expired: "stop",
  converted: "ok",
};

export default async function QuotesPage() {
  const quotes = await portalQuotes();

  return (
    <>
      <PageHeader
        title="استعلام قیمت"
        subtitle="برای سفارش‌های بزرگ یا خارج از لیست قیمت، قبل از ثبت سفارش قیمت بگیرید"
      />

      {quotes.length === 0 ? (
        <EmptyState>هنوز استعلامی ثبت نکرده‌اید.</EmptyState>
      ) : (
        <TableWrap caption="استعلام‌های قیمت شما">
          <Thead>
            <Tr>
              <Th>شماره</Th>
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
                <Td numeric>{formatRial(q.total)}</Td>
                <Td>{q.expires}</Td>
                <Td>
                  <Chip tone={tone[q.status] ?? "default"}>{q.statusLabel}</Chip>
                </Td>
                <Td>›</Td>
              </LinkRow>
            ))}
          </Tbody>
        </TableWrap>
      )}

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
