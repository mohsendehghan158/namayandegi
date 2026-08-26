import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Field, Input, Select } from "@/components/ui/Field";
import { Tabs } from "@/components/ui/Tabs";
import { Rows, Row } from "@/components/ui/Rows";
import { KV } from "@/components/ui/Misc";
import { dealer } from "@/lib/mock";

export const metadata: Metadata = { title: "پروفایل نمایندگی" };

function BaseInfoTab() {
  return (
    <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
      <Card>
        <CardTitle>اطلاعات پایه</CardTitle>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <Field label="نام نمایندگی"><Input defaultValue={dealer.name} /></Field>
          <Field label="نوع"><Select><option>{dealer.type}</option></Select></Field>
          <Field label="شناسهٔ ملی"><Input placeholder="…" /></Field>
          <Field label="کد اقتصادی"><Input placeholder="…" /></Field>
          <Field label="تلفن"><Input placeholder="…" /></Field>
          <Field label="ایمیل"><Input placeholder="…" /></Field>
        </div>
        <span className="text-[11.5px] text-ink3">
          تغییر فیلدهای مالیاتی نیازمند تأیید شرکت است
        </span>
      </Card>
      <div className="flex flex-col gap-3.5">
        <Card muted>
          <CardTitle>وضعیت نمایندگی</CardTitle>
          <KV label="سطح" value={dealer.level} />
          <KV label="وضعیت" value={dealer.status} />
          <KV label="کارشناس فروش" value={dealer.salesRep} />
          <KV label="قلمرو" value={dealer.province} />
        </Card>
        <Card>
          <CardTitle>مدارک</CardTitle>
          <Rows>
            <Row title="پروانهٔ کسب" subtitle="انقضا: ۱۵ اسفند ۱۴۰۴" end={<Chip tone="ok">معتبر</Chip>} />
            <Row title="قرارداد نمایندگی" subtitle="انقضا: ۳۱ خرداد ۱۴۰۵" end={<Chip tone="ok">معتبر</Chip>} />
            <Row
              title="گواهی ارزش افزوده"
              subtitle="انقضا: ۲۰ آذر ۱۴۰۴"
              end={
                <>
                  <Chip tone="warn">نزدیک انقضا</Chip>
                  <Button size="sm">بارگذاری</Button>
                </>
              }
            />
          </Rows>
        </Card>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <>
      <PageHeader title="پروفایل نمایندگی" actions={<Button variant="primary">ذخیرهٔ تغییرات</Button>} />
      <Tabs
        tabs={[
          { label: "اطلاعات", content: <BaseInfoTab /> },
          { label: "آدرس‌ها", content: <Card>آدرس‌های ثبت‌شدهٔ نمایندگی</Card> },
          { label: "مدارک", content: <Card>مدارک بارگذاری‌شده</Card> },
          { label: "قرارداد", content: <Card>متن و پیوست قرارداد نمایندگی</Card> },
        ]}
      />
    </>
  );
}
