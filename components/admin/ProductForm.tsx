import { Card, CardTitle } from "@/components/ui/Card";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Tabs } from "@/components/ui/Tabs";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { Placeholder } from "@/components/ui/Misc";
import { productTaxIds } from "@/lib/mock-features";

export type ProductDraft = {
  name: string;
  sku: string;
  group: string;
};

const groups = ["گروه الف", "گروه ب"];

/** Shared by the create and edit screens; `product` is absent when creating. */
export function ProductForm({ product }: { product?: ProductDraft }) {
  return (
    <Tabs
      label="بخش‌های ویرایش کالا"
      tabs={[
        {
          label: "اطلاعات",
          content: (
            <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[2fr_1fr]">
              <Card>
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <Field label="نام کالا">
                    <Input defaultValue={product?.name} placeholder="نام کالا" />
                  </Field>
                  <Field label="کد کالا">
                    <Input
                      defaultValue={product?.sku}
                      placeholder="SKU-…"
                      className="font-mono"
                    />
                  </Field>
                  <Field label="گروه">
                    <Select defaultValue={product?.group ?? ""}>
                      <option value="" disabled>
                        انتخاب کنید
                      </option>
                      {groups.map((g) => (
                        <option key={g}>{g}</option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="برند">
                    <Select defaultValue="برند نمونه">
                      <option>برند نمونه</option>
                    </Select>
                  </Field>
                  <Field label="واحد پایه">
                    <Select defaultValue="عدد">
                      <option>عدد</option>
                    </Select>
                  </Field>
                  <Field label="نرخ مالیات">
                    <Select defaultValue="۱۰٪">
                      <option>۱۰٪</option>
                    </Select>
                  </Field>
                  <Field
                    label="شناسهٔ کالا/خدمت"
                    hint="کد ۱۳ رقمی استاندارد؛ بدون آن صورتحساب در مودیان پذیرفته نمی‌شود."
                  >
                    <Input
                      defaultValue={product ? productTaxIds[product.sku] : ""}
                      placeholder="۱۳ رقم"
                      dir="ltr"
                      className="font-mono"
                    />
                  </Field>
                  <Field label="وزن (کیلوگرم)">
                    <Input defaultValue={product ? "2.4" : ""} dir="ltr" />
                  </Field>
                  <Field label="ابعاد">
                    <Input defaultValue={product ? "30×20×15" : ""} dir="ltr" />
                  </Field>
                </div>
                <Field label="توضیحات">
                  <Textarea />
                </Field>

                <CardTitle as="h3">واحدها و ضرایب تبدیل</CardTitle>
                <TableWrap caption="واحدهای بسته‌بندی و ضریب تبدیل هرکدام">
                  <Thead>
                    <Tr>
                      <Th>واحد</Th>
                      <Th>ضریب به واحد پایه</Th>
                      <Th>قابل سفارش</Th>
                      <Th>پیش‌فرض</Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    <Tr>
                      <Td>عدد</Td>
                      <Td numeric>۱</Td>
                      <Td>بله</Td>
                      <Td>—</Td>
                    </Tr>
                    <Tr>
                      <Td>بسته ۶ عددی</Td>
                      <Td numeric>۶</Td>
                      <Td>بله</Td>
                      <Td>—</Td>
                    </Tr>
                    <Tr>
                      <Td>کارتن ۱۲ عددی</Td>
                      <Td numeric>۱۲</Td>
                      <Td>بله</Td>
                      <Td>✓</Td>
                    </Tr>
                  </Tbody>
                </TableWrap>
              </Card>

              <div className="flex flex-col gap-3.5">
                <Card>
                  <CardTitle as="h3">رسانه</CardTitle>
                  <Placeholder height={110}>آپلود تصویر — کشیدن و رها کردن</Placeholder>
                </Card>
                <Card>
                  <CardTitle as="h3">قواعد سفارش</CardTitle>
                  <Field label="حداقل سفارش (MOQ)">
                    <Input defaultValue={product ? "۱ کارتن" : ""} />
                  </Field>
                  <Field label="ضریب سفارش">
                    <Input defaultValue="۱" />
                  </Field>
                  <Field label="حداکثر در هر سفارش">
                    <Input defaultValue="بدون محدودیت" />
                  </Field>
                </Card>
                <Card muted>
                  <CardTitle as="h3" right="فاز ۲">
                    دسترسی
                  </CardTitle>
                  <Placeholder height={60}>
                    قابل سفارش برای: همه / سطح مشخص / فهرست نمایندگان
                  </Placeholder>
                </Card>
              </div>
            </div>
          ),
        },
        {
          label: "تنوع‌ها و واحدها",
          content: <Card>مدیریت تنوع‌های رنگ/سایز و واحدهای بسته‌بندی</Card>,
        },
        { label: "رسانه", content: <Card>گالری تصاویر و ویدیوی محصول</Card> },
        { label: "ویژگی‌ها", content: <Card>ویژگی‌های فنی بر اساس گروه کالا</Card> },
        {
          label: "دسترسی نمایندگان",
          content: <Card>محدودسازی دسترسی به سطح یا فهرست نمایندگان</Card>,
        },
      ]}
    />
  );
}
