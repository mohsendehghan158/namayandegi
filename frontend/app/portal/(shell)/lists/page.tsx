import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Rows, Row } from "@/components/ui/Rows";
import { EmptyState } from "@/components/ui/Misc";
import { formatRial, toPersianDigits } from "@/lib/format";
import { savedLists } from "@/lib/mock-features";

export const metadata: Metadata = { title: "لیست‌های خرید" };

export default function ListsPage() {
  const scheduled = savedLists.filter((l) => l.schedule);

  return (
    <>
      <PageHeader
        title="لیست‌های خرید"
        subtitle="سبدهای تکراری را یک بار بسازید و هر بار با یک کلیک سفارش بدهید"
        actions={<Button variant="primary">لیست جدید</Button>}
      />

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
        {savedLists.map((l) => (
          <Card key={l.id}>
            <CardTitle
              right={
                l.shared ? <Chip>مشترک</Chip> : <Chip tone="default">شخصی</Chip>
              }
            >
              {l.name}
            </CardTitle>
            <div className="flex flex-col gap-1 text-[12.5px] text-ink3">
              <span>
                {toPersianDigits(l.items)} قلم · {formatRial(l.total)} ریال
              </span>
              <span>
                ساختهٔ {l.owner} · بروزرسانی {l.updatedAt}
              </span>
              {l.schedule && (
                <span className="text-warn">سفارش خودکار: {l.schedule}</span>
              )}
            </div>
            <div className="mt-auto flex flex-wrap gap-2 pt-1">
              <Button size="sm" variant="primary" href="/portal/cart">
                افزودن به سبد
              </Button>
              <Button size="sm">ویرایش</Button>
              <Button size="sm">زمان‌بندی</Button>
            </div>
          </Card>
        ))}
      </div>

      <Card muted>
        <CardTitle right={`${toPersianDigits(scheduled.length)} فعال`}>
          سفارش‌های زمان‌بندی‌شده
        </CardTitle>
        {scheduled.length === 0 ? (
          <EmptyState>هیچ لیستی زمان‌بندی نشده است.</EmptyState>
        ) : (
          <Rows>
            {scheduled.map((l) => (
              <Row
                key={l.id}
                title={l.name}
                subtitle={`${l.schedule} · ${toPersianDigits(l.items)} قلم · ${formatRial(l.total)} ریال`}
                end={
                  <>
                    <Chip tone="ok">فعال</Chip>
                    <Button size="sm">توقف</Button>
                  </>
                }
              />
            ))}
          </Rows>
        )}
        <span className="text-[11.5px] text-ink3">
          سفارش زمان‌بندی‌شده پیش از ثبت برای تأیید شما ارسال می‌شود؛ بدون تأیید
          ثبت نمی‌شود.
        </span>
      </Card>
    </>
  );
}
