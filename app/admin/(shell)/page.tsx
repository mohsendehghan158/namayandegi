import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Stat } from "@/components/ui/Stat";
import { Card, CardTitle } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Rows, Row } from "@/components/ui/Rows";
import { Placeholder, ProgressBar } from "@/components/ui/Misc";
import { topDealers, churnRisk, todaysTasks } from "@/lib/mock";

export const metadata: Metadata = { title: "داشبورد مدیریت" };

export default function AdminDashboardPage() {
  return (
    <>
      <PageHeader title="داشبورد مدیریت" subtitle="آبان ۱۴۰۴ · مقایسه با ماه گذشته" actions={<Chip>بازه: این ماه ▾</Chip>} />

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Stat label="فروش ماه" value="۴٬۲۱۰" detail="میلیون ریال · +۱۲٪" />
        <Stat
          label="تحقق هدف"
          value="۷۴٪"
          detail={
            <span className="mt-1 block w-full">
              <ProgressBar percent={74} />
            </span>
          }
        />
        <Stat label="مطالبات جاری" value="۱۸٬۹۰۰" detail="میلیون ریال" />
        <Stat label="معوق" value="۲٬۳۴۰" detail="۱۷ نماینده" />
      </div>

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[2fr_1fr]">
        <Card>
          <CardTitle right="۱۲ ماه">روند فروش</CardTitle>
          <Placeholder height={180}>نمودار خطی — فروش ماهانه در برابر هدف</Placeholder>
        </Card>
        <Card>
          <CardTitle>کارهای امروز</CardTitle>
          <Rows>
            {todaysTasks.map((t) => (
              <Link key={t.title} href={t.href}>
                <Row
                  title={t.title}
                  subtitle={t.detail}
                  end={t.tag && <Chip tone={t.tone}>{t.tag}</Chip>}
                  className="cursor-pointer hover:bg-sub"
                />
              </Link>
            ))}
          </Rows>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-3">
        <Card>
          <CardTitle>نمایندگان برتر</CardTitle>
          <Rows>
            {topDealers.map((d) => (
              <Row key={d.name} title={d.name} subtitle={d.amount} end={<Chip tone={d.tone}>{d.pct}</Chip>} />
            ))}
          </Rows>
        </Card>
        <Card>
          <CardTitle right="فاز ۳">در معرض ریزش</CardTitle>
          <Rows>
            {churnRisk.map((d) => (
              <Row key={d.name} title={d.name} subtitle={d.info} />
            ))}
          </Rows>
        </Card>
        <Card>
          <CardTitle>کالاهای پرفروش</CardTitle>
          <Placeholder height={120}>نمودار میله‌ای افقی</Placeholder>
        </Card>
      </div>
    </>
  );
}
