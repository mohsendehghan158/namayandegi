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
import { orderStatusTone } from "@/lib/mock";
import { creditCard, notices, portalOrders, rewards } from "@/lib/data/portal";

export const metadata: Metadata = { title: "داشبورد" };

export default async function PortalDashboardPage() {
  const [credit, orders, allNotices, rebate] = await Promise.all([
    creditCard(),
    portalOrders(),
    notices(),
    rewards(),
  ]);

  const recentOrders = orders.slice(0, 3);
  const unreadNotices = allNotices.filter((n) => !n.read).slice(0, 2);

  const openOrders = orders.filter(
    (order) => order.status !== "delivered" && order.status !== "cancelled",
  );
  const awaitingApproval = orders.filter(
    (order) => order.status === "credit_review" || order.status === "finance_review",
  );

  // پیشرفت تا پلهٔ بعد از روی همان اعدادی که بک‌اند داده حساب می‌شود.
  const rebateProgress =
    rebate.gapToNext === null || rebate.volume + rebate.gapToNext === 0
      ? 100
      : Math.round((rebate.volume / (rebate.volume + rebate.gapToNext)) * 100);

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
        <Stat label="مانده حساب" value={formatRial(credit.invoiced)} detail="بدهکار · ریال" />
        <Stat
          label="اعتبار آزاد"
          value={formatRial(credit.free)}
          detail={`از سقف ${formatRial(credit.limit)}`}
        />
        <Stat
          label="سفارش‌های باز"
          value={toPersianDigits(openOrders.length)}
          detail={`${toPersianDigits(awaitingApproval.length)} در انتظار تأیید`}
        />
        <Stat label="سررسید گذشته" value={formatRial(credit.overdue)} detail="ریال" />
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
              <Link key={o.slug} href={`/portal/orders/${o.slug}`}>
                <Row
                  title={`سفارش ${o.id}`}
                  subtitle={`${toPersianDigits(o.rows)} ردیف · ${formatRial(o.amount)} ریال`}
                  end={<Chip tone={orderStatusTone[o.status]}>{o.statusLabel}</Chip>}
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
          <KV label="خرید دوره" value={formatRial(rebate.volume)} />
          <KV
            label="پلهٔ فعلی"
            value={
              rebate.currentTier === null
                ? "هنوز به پله نرسیده"
                : `${rebate.currentTier} · ${toPersianDigits(rebate.currentRate ?? 0)}٪`
            }
          />
          <ProgressBar percent={rebateProgress} label="پیشرفت تا پلهٔ بعد" />
          {rebate.nextTier !== null && rebate.gapToNext !== null && (
            <span className="text-[11.5px] text-ink3">
              {formatRial(rebate.gapToNext)} ریال تا {rebate.nextTier} — نرخ به کل خرید
              دوره اعمال می‌شود.
            </span>
          )}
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
