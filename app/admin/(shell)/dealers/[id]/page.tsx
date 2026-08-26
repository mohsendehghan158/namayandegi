import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Stat } from "@/components/ui/Stat";
import { Tabs } from "@/components/ui/Tabs";
import { Placeholder, KV, ProgressBar, Split } from "@/components/ui/Misc";

function SummaryTab() {
  return (
    <div className="flex flex-col gap-3.5">
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
        <Card>
          <CardTitle>اطلاعات پایه</CardTitle>
          <KV label="شناسهٔ ملی" value="…" />
          <KV label="کد اقتصادی" value="…" />
          <KV label="قلمرو" value="استان البرز — انحصاری" />
          <KV label="کارشناس فروش" value="کارشناس ۱" />
          <KV label="سطح" value="نقره‌ای" />
          <KV label="شرایط پرداخت پیش‌فرض" value="اعتباری ۳۰ روزه" />
        </Card>
        <Card>
          <CardTitle>اعتبار</CardTitle>
          <KV label="سقف اعتبار" value="۲۵۰٬۰۰۰٬۰۰۰" />
          <KV label="مصرف‌شده" value="۲۰۸٬۰۰۰٬۰۰۰" />
          <KV label="آزاد" value="۴۲٬۰۰۰٬۰۰۰" />
          <ProgressBar percent={83} />
          <Split>
            <Button size="sm">تغییر سقف</Button>
            <Button size="sm">تاریخچهٔ تغییرات</Button>
          </Split>
          <Placeholder>تفکیک مصرف: فاکتور باز ۱۸۳٫۵ + سفارش تأییدشدهٔ تحویل‌نشده ۲۴٫۵</Placeholder>
        </Card>
      </div>
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
        <Card>
          <CardTitle>خرید ۱۲ ماه</CardTitle>
          <Placeholder height={130}>نمودار میله‌ای ماهانه</Placeholder>
        </Card>
        <Card>
          <CardTitle>ترکیب سبد خرید</CardTitle>
          <Placeholder height={130}>سهم گروه‌های کالا · کالاهایی که نمی‌خرد</Placeholder>
        </Card>
      </div>
    </div>
  );
}

export default async function DealerProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <>
      <PageHeader
        title="نمایندگی البرز"
        subtitle={<><span className="font-mono">{id}</span> · حقوقی · عضویت از فروردین ۱۴۰۲</>}
        actions={
          <>
            <Button>تعلیق</Button>
            <Button>تغییر سطح</Button>
            <Button variant="primary">ویرایش</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Stat label="خرید ۱۲ ماه" value="۸۴۰" detail="میلیون ریال" />
        <Stat label="مانده" value="۱۸۳٫۵" detail="میلیون ریال" />
        <Stat label="معوق" value="۱۲" detail="۱ فاکتور · ۱۱ روز" />
        <Stat label="تحقق هدف" value="۶۸٪" detail={<span className="mt-1 block"><ProgressBar percent={68} /></span>} />
      </div>

      <Tabs
        tabs={[
          { label: "خلاصه", content: <SummaryTab /> },
          { label: "سفارش‌ها", content: <Card>فهرست سفارش‌های این نماینده</Card> },
          { label: "مالی و اعتبار", content: <Card>گردش حساب و بلاک‌های اعتباری</Card> },
          { label: "کاربران", content: <Card>کاربران این نمایندگی</Card> },
          { label: "مدارک و قرارداد", content: <Card>مدارک و قرارداد نمایندگی</Card> },
          { label: "قیمت و تخفیف اختصاصی", content: <Card>لیست قیمت و تخفیف‌های اختصاصی</Card> },
          { label: "تاریخچه", content: <Card>تاریخچهٔ تغییرات و تعاملات</Card> },
        ]}
      />
    </>
  );
}
