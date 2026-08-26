import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Field, Select, Input } from "@/components/ui/Field";
import { Tabs } from "@/components/ui/Tabs";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { Placeholder, Split, HLine } from "@/components/ui/Misc";
import { priceLists, discountRules } from "@/lib/mock";

export const metadata: Metadata = { title: "قیمت و تخفیف" };

function PriceListsTab() {
  return (
    <TableWrap>
      <Thead>
        <Tr>
          <Th>نام</Th>
          <Th>تخصیص</Th>
          <Th>ارز</Th>
          <Th>از تاریخ</Th>
          <Th>تا تاریخ</Th>
          <Th>اقلام</Th>
          <Th>وضعیت</Th>
          <Th></Th>
        </Tr>
      </Thead>
      <Tbody>
        {priceLists.map((p) => (
          <Tr key={p.name}>
            <Td>{p.name}</Td>
            <Td>{p.scope}</Td>
            <Td>{p.currency}</Td>
            <Td>{p.from}</Td>
            <Td>{p.to}</Td>
            <Td numeric>{p.items}</Td>
            <Td><Chip tone={p.tone}>{p.status}</Chip></Td>
            <Td><Button size="sm">ویرایش</Button></Td>
          </Tr>
        ))}
      </Tbody>
    </TableWrap>
  );
}

export default function PricingPage() {
  return (
    <>
      <PageHeader
        title="قیمت و تخفیف"
        actions={
          <>
            <Button>شبیه‌ساز قیمت</Button>
            <Button variant="primary">لیست قیمت جدید</Button>
          </>
        }
      />

      <Tabs
        tabs={[
          { label: "لیست‌های قیمت", content: <PriceListsTab /> },
          { label: "قواعد تخفیف", content: <PriceListsTab /> },
          { label: "کمپین‌ها", content: <Card>کمپین‌های زمان‌دار تخفیف</Card> },
          { label: "تخفیف‌های اختصاصی", content: <Card>تخفیف اختصاصی هر نماینده</Card> },
        ]}
      />

      <Card>
        <CardTitle>قواعد تخفیف — ترتیب اعمال</CardTitle>
        <TableWrap>
          <Thead>
            <Tr>
              <Th>اولویت</Th>
              <Th>نام قاعده</Th>
              <Th>نوع</Th>
              <Th>شرط</Th>
              <Th>مقدار</Th>
              <Th>انحصاری</Th>
              <Th>بازه</Th>
              <Th>وضعیت</Th>
            </Tr>
          </Thead>
          <Tbody>
            {discountRules.map((r) => (
              <Tr key={r.priority}>
                <Td numeric>{r.priority}</Td>
                <Td>{r.name}</Td>
                <Td>{r.type}</Td>
                <Td>{r.condition}</Td>
                <Td>{r.value}</Td>
                <Td>{r.exclusive ? "بله" : "خیر"}</Td>
                <Td>{r.range}</Td>
                <Td><Chip tone="ok">{r.status}</Chip></Td>
              </Tr>
            ))}
          </Tbody>
        </TableWrap>
        <Split>
          <Button size="sm">افزودن قاعده</Button>
          <HLine />
          <span className="text-[11.5px] text-ink3">ترتیب با کشیدن و رها کردن تغییر می‌کند</span>
        </Split>
      </Card>

      <Card muted>
        <CardTitle>شبیه‌ساز</CardTitle>
        <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          <Field label="نماینده"><Select><option>نمایندگی البرز</option></Select></Field>
          <Field label="کالا"><Select><option>SKU-10502</option></Select></Field>
          <Field label="تعداد"><Input defaultValue="۱۵" /></Field>
          <Field label="شرایط پرداخت"><Select><option>نقدی</option></Select></Field>
        </div>
        <Placeholder height={80}>خروجی: قیمت پایه ← قاعده ۱ ← قاعده ۲ ← قاعده ۴ ← قیمت نهایی</Placeholder>
      </Card>
    </>
  );
}
