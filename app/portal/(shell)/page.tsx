import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Stat } from "@/components/ui/Stat";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Rows, Row, Thumb } from "@/components/ui/Rows";
import { KV, ProgressBar } from "@/components/ui/Misc";
import { formatRial, toPersianDigits } from "@/lib/format";
import { dealer, orders, notices, orderStatusLabel, orderStatusTone } from "@/lib/mock";
import { rebateStanding } from "@/lib/mock-features";

export const metadata: Metadata = { title: "داشبورد" };

export default function PortalDashboardPage() {
  const recentOrders = orders.slice(0, 3);
  const unreadNotices = notices.filter((n) => !n.read).slice(0, 2);

  return (
    <>
      <PageHeader
        title="داشبورد"
        subtitle="نمای کلی وضعیت خرید و حساب نمایندگی"
        actions={
          <Button variant="primary" href="/portal/quick-order">
            سفارش سریع
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Stat label="مانده حساب" value={formatRial(dealer.balance)} detail="بدهکار · ریال" />
        <Stat label="اعتبار آزاد" value={formatRial(dealer.freeCredit)} detail={`از سقف ${formatRial(dealer.creditLimit)}`} />
        <Stat label="سفارش‌های باز" value="۵" detail="۲ در انتظار تأیید" />
        <Stat label="سررسید نزدیک" value="۳" detail="تا ۱۰ روز آینده" />
      </div>

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[2fr_1fr]">
        <Card>
          <CardTitle
            right={
              <Link href="/portal/orders" className="cursor-pointer hover:text-ink2">
                همه ›
              </Link>
            }
          >
            آخرین سفارش‌ها
          </CardTitle>
          <Rows>
            {recentOrders.map((o) => (
              <Link key={o.id} href={`/portal/orders/${o.slug}`}>
                <Row
                  title={`سفارش ${o.id}`}
                  subtitle={`${o.rows} ردیف · ${formatRial(o.amount)} ریال`}
                  end={<Chip tone={orderStatusTone[o.status]}>{orderStatusLabel[o.status]}</Chip>}
                  className="cursor-pointer hover:bg-sub"
                />
              </Link>
            ))}
          </Rows>
        </Card>
        <Card>
          <CardTitle>بخشنامه‌های خوانده‌نشده</CardTitle>
          <Rows>
            {unreadNotices.map((n) => (
              <Link key={n.id} href="/portal/notices">
                <Row title={n.title} subtitle={n.date} className="cursor-pointer hover:bg-sub" />
              </Link>
            ))}
          </Rows>
          <Button size="sm" href="/portal/notices">
            تأیید مطالعه
          </Button>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
        <Card>
          <CardTitle
            right={
              <Link href="/portal/rewards" className="cursor-pointer hover:text-ink2">
                باشگاه پاداش ›
              </Link>
            }
          >
            پاداش این دوره
          </CardTitle>
          <KV label="خرید دوره" value={formatRial(rebateStanding.volume)} />
          <KV label="پلهٔ فعلی" value={`${rebateStanding.currentTier} · ${toPersianDigits(rebateStanding.currentRate)}٪`} />
          <ProgressBar percent={71} label="پیشرفت تا پلهٔ بعد" />
          <span className="text-[11.5px] text-ink3">
            {formatRial(rebateStanding.toNextTier)} ریال تا {rebateStanding.nextTier} —
            نرخ به کل خرید دوره اعمال می‌شود.
          </span>
        </Card>
        <Card>
          <CardTitle>سفارش مجدد سریع</CardTitle>
          <Rows>
            <Row
              thumb={<Thumb />}
              title="کالای پرتکرار ۱"
              subtitle="آخرین خرید: ۲۴ روز پیش"
              end={<Button size="sm">افزودن</Button>}
            />
            <Row
              thumb={<Thumb />}
              title="کالای پرتکرار ۲"
              subtitle="آخرین خرید: ۳۱ روز پیش"
              end={<Button size="sm">افزودن</Button>}
            />
          </Rows>
        </Card>
      </div>
    </>
  );
}
