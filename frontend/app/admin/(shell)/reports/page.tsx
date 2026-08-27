import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field, Select } from "@/components/ui/Field";
import { Rows, Row } from "@/components/ui/Rows";
import { Placeholder, Split } from "@/components/ui/Misc";

export const metadata: Metadata = { title: "گزارش‌ها" };

const groups = [
  {
    title: "فروش",
    items: ["فروش به تفکیک نماینده", "فروش به تفکیک کالا", "فروش به تفکیک منطقه", "تحقق هدف"],
  },
  {
    title: "مالی",
    items: ["مانده و گردش نمایندگان", "آنالیز سنی مطالبات", "وصولی دوره", "استثناهای اعتباری"],
  },
  {
    title: "عملیات",
    items: ["زمان چرخهٔ سفارش", "کالاهای بی‌حرکت", "نرخ مرجوعی", "نمایندگان غیرفعال"],
  },
];

export default function ReportsPage() {
  return (
    <>
      <PageHeader
        title="گزارش‌ها"
        actions={
          <>
            <Button>گزارش ذخیره‌شده</Button>
            <Button variant="primary">گزارش جدید</Button>
          </>
        }
      />
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-3">
        {groups.map((g) => (
          <Card key={g.title}>
            <CardTitle>{g.title}</CardTitle>
            <Rows>
              {g.items.map((item) => (
                <Row key={item} title={item} end={<Button size="sm">اجرا</Button>} />
              ))}
            </Rows>
          </Card>
        ))}
      </div>
      <Card>
        <CardTitle right="فاز ۲">گزارش‌ساز</CardTitle>
        <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          <Field label="موضوع"><Select><option>فروش</option></Select></Field>
          <Field label="بازه"><Select><option>۱۲ ماه اخیر</option></Select></Field>
          <Field label="گروه‌بندی"><Select><option>نماینده × ماه</option></Select></Field>
          <Field label="خروجی"><Select><option>اکسل</option></Select></Field>
        </div>
        <Placeholder height={110}>پیش‌نمایش جدول + نمودار</Placeholder>
        <Split>
          <Button size="sm">ذخیرهٔ گزارش</Button>
          <Button size="sm">ارسال زمان‌بندی‌شده به ایمیل</Button>
        </Split>
      </Card>
    </>
  );
}
