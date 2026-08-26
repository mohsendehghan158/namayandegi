import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Stat } from "@/components/ui/Stat";
import { Tabs } from "@/components/ui/Tabs";
import { Placeholder, KV, ProgressBar, Split } from "@/components/ui/Misc";
import { formatRial } from "@/lib/format";
import { adminDealers, findDealer } from "@/lib/mock";

// The mock data set is fixed, so anything outside it is a genuine 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return adminDealers.map((d) => ({ id: d.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const d = findDealer(id);
  return { title: d ? d.name : "نماینده یافت نشد" };
}

type Dealer = (typeof adminDealers)[number];

function SummaryTab({ dealer }: { dealer: Dealer }) {
  const limit = 250_000_000;
  const used = dealer.balance + 24_500_000;
  const free = Math.max(0, limit - used);
  const usedPercent = Math.round((used / limit) * 100);

  return (
    <div className="flex flex-col gap-3.5">
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
        <Card>
          <CardTitle>اطلاعات پایه</CardTitle>
          <KV label="شناسهٔ ملی" value="…" />
          <KV label="کد اقتصادی" value="…" />
          <KV label="قلمرو" value={`استان ${dealer.province} — انحصاری`} />
          <KV label="کارشناس فروش" value={dealer.rep} />
          <KV label="سطح" value={dealer.level} />
          <KV label="شرایط پرداخت پیش‌فرض" value="اعتباری ۳۰ روزه" />
        </Card>
        <Card>
          <CardTitle>اعتبار</CardTitle>
          <KV label="سقف اعتبار" value={formatRial(limit)} />
          <KV label="مصرف‌شده" value={formatRial(used)} />
          <KV label="آزاد" value={formatRial(free)} />
          <ProgressBar percent={usedPercent} label="درصد مصرف اعتبار" />
          <Split>
            <Button size="sm">تغییر سقف</Button>
            <Button size="sm">تاریخچهٔ تغییرات</Button>
          </Split>
          <Placeholder>
            تفکیک مصرف: فاکتور باز {formatRial(dealer.balance)} + سفارش تأییدشدهٔ
            تحویل‌نشده {formatRial(24_500_000)}
          </Placeholder>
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
  const dealer = findDealer(id);
  if (!dealer) notFound();

  const million = (n: number) => formatRial(Math.round(n / 100_000) / 10);

  return (
    <>
      <PageHeader
        title={dealer.name}
        subtitle={
          <>
            <span className="font-mono">{dealer.id}</span> · حقوقی · عضویت از فروردین ۱۴۰۲
          </>
        }
        actions={
          <>
            <Button>{dealer.status === "تعلیق" ? "رفع تعلیق" : "تعلیق"}</Button>
            <Button>تغییر سطح</Button>
            <Button variant="primary">ویرایش</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Stat
          label="خرید ۳ ماه"
          value={million(dealer.purchase3m)}
          detail="میلیون ریال"
        />
        <Stat label="مانده" value={million(dealer.balance)} detail="میلیون ریال" />
        <Stat
          label="معوق"
          value={million(dealer.overdue)}
          detail={dealer.overdue ? "۱ فاکتور · ۱۱ روز" : "بدون معوقه"}
        />
        <Stat
          label="تحقق هدف"
          value="۶۸٪"
          detail={
            <span className="mt-1 block">
              <ProgressBar percent={68} label="تحقق هدف فروش" />
            </span>
          }
        />
      </div>

      <Tabs
        tabs={[
          { label: "خلاصه", content: <SummaryTab dealer={dealer} /> },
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
