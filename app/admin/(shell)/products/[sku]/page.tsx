import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Tabs } from "@/components/ui/Tabs";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { Placeholder } from "@/components/ui/Misc";

export default async function ProductEditPage({
  params,
}: {
  params: Promise<{ sku: string }>;
}) {
  const { sku } = await params;

  return (
    <>
      <PageHeader
        title="ویرایش کالا"
        subtitle={<span className="font-mono">{sku}</span>}
        actions={
          <>
            <Button href="/admin/products">انصراف</Button>
            <Button variant="primary">ذخیره</Button>
          </>
        }
      />

      <Tabs
        tabs={[
          {
            label: "اطلاعات",
            content: (
              <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[2fr_1fr]">
                <Card>
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <Field label="نام کالا"><Input defaultValue="نام کالا نمونه ۴" /></Field>
                    <Field label="کد کالا"><Input defaultValue={sku} className="font-mono" /></Field>
                    <Field label="گروه"><Select><option>گروه ب</option></Select></Field>
                    <Field label="برند"><Select><option>برند نمونه</option></Select></Field>
                    <Field label="واحد پایه"><Select><option>عدد</option></Select></Field>
                    <Field label="نرخ مالیات"><Select><option>۱۰٪</option></Select></Field>
                    <Field label="وزن (کیلوگرم)"><Input defaultValue="2.4" dir="ltr" /></Field>
                    <Field label="ابعاد"><Input defaultValue="30×20×15" dir="ltr" /></Field>
                  </div>
                  <Field label="توضیحات"><Textarea /></Field>
                  <CardTitle>واحدها و ضرایب تبدیل</CardTitle>
                  <TableWrap>
                    <Thead>
                      <Tr>
                        <Th>واحد</Th>
                        <Th>ضریب به واحد پایه</Th>
                        <Th>قابل سفارش</Th>
                        <Th>پیش‌فرض</Th>
                      </Tr>
                    </Thead>
                    <Tbody>
                      <Tr><Td>عدد</Td><Td numeric>۱</Td><Td>بله</Td><Td>—</Td></Tr>
                      <Tr><Td>بسته ۶ عددی</Td><Td numeric>۶</Td><Td>بله</Td><Td>—</Td></Tr>
                      <Tr><Td>کارتن ۱۲ عددی</Td><Td numeric>۱۲</Td><Td>بله</Td><Td>✓</Td></Tr>
                    </Tbody>
                  </TableWrap>
                </Card>
                <div className="flex flex-col gap-3.5">
                  <Card>
                    <CardTitle>رسانه</CardTitle>
                    <Placeholder height={110}>آپلود تصویر — کشیدن و رها کردن</Placeholder>
                  </Card>
                  <Card>
                    <CardTitle>قواعد سفارش</CardTitle>
                    <Field label="حداقل سفارش (MOQ)"><Input defaultValue="۱ کارتن" /></Field>
                    <Field label="ضریب سفارش"><Input defaultValue="۱" /></Field>
                    <Field label="حداکثر در هر سفارش"><Input defaultValue="بدون محدودیت" /></Field>
                  </Card>
                  <Card muted>
                    <CardTitle right="فاز ۲">دسترسی</CardTitle>
                    <Placeholder height={60}>قابل سفارش برای: همه / سطح مشخص / فهرست نمایندگان</Placeholder>
                  </Card>
                </div>
              </div>
            ),
          },
          { label: "تنوع‌ها و واحدها", content: <Card>مدیریت تنوع‌های رنگ/سایز و واحدهای بسته‌بندی</Card> },
          { label: "رسانه", content: <Card>گالری تصاویر و ویدیوی محصول</Card> },
          { label: "ویژگی‌ها", content: <Card>ویژگی‌های فنی بر اساس گروه کالا</Card> },
          { label: "دسترسی نمایندگان", content: <Card>محدودسازی دسترسی به سطح یا فهرست نمایندگان</Card> },
        ]}
      />
    </>
  );
}
