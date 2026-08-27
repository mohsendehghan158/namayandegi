import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Field, Select } from "@/components/ui/Field";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { Placeholder, Tag } from "@/components/ui/Misc";

export const metadata: Metadata = { title: "مرجوعی" };

export default function ReturnsPage() {
  return (
    <>
      <PageHeader
        title="مرجوعی"
        subtitle={<Tag>فاز ۲</Tag>}
        actions={<Button variant="primary">درخواست جدید</Button>}
      />
      <TableWrap>
        <Thead>
          <Tr>
            <Th>شماره</Th>
            <Th>تاریخ</Th>
            <Th>سفارش مرجع</Th>
            <Th>اقلام</Th>
            <Th>دلیل</Th>
            <Th>وضعیت</Th>
          </Tr>
        </Thead>
        <Tbody>
          <Tr>
            <Td className="font-mono">RMA-۳۱</Td>
            <Td>۱۸ آبان</Td>
            <Td className="font-mono">۱۴۰۴-۰۸۰۲</Td>
            <Td numeric>۲</Td>
            <Td>آسیب در حمل</Td>
            <Td><Chip tone="warn">در انتظار بازرسی</Chip></Td>
          </Tr>
          <Tr>
            <Td className="font-mono">RMA-۲۸</Td>
            <Td>۳ مهر</Td>
            <Td className="font-mono">۱۴۰۴-۰۷۰۱</Td>
            <Td numeric>۱</Td>
            <Td>مغایرت کالا</Td>
            <Td><Chip tone="ok">اعتبار صادر شد</Chip></Td>
          </Tr>
        </Tbody>
      </TableWrap>

      <Card>
        <CardTitle>فرم درخواست</CardTitle>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <Field label="سفارش مرجع">
            <Select><option>انتخاب از سفارش‌های تحویل‌شده</option></Select>
          </Field>
          <Field label="دلیل">
            <Select><option>آسیب / مغایرت / نقص فنی</option></Select>
          </Field>
          <Field label="تصویر">
            <Select><option>آپلود</option></Select>
          </Field>
        </div>
        <Placeholder height={70}>جدول انتخاب اقلام و تعداد مرجوعی از ردیف‌های سفارش</Placeholder>
      </Card>
    </>
  );
}
