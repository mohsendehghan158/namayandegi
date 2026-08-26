import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { Rows, Row } from "@/components/ui/Rows";
import { Timeline, type TimelineStep } from "@/components/ui/Timeline";
import { KV, Split } from "@/components/ui/Misc";
import { formatRial } from "@/lib/format";
import { findOrder, orders, orderStatusLabel, orderStatusTone } from "@/lib/mock";

// The mock data set is fixed, so anything outside it is a genuine 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return orders.map((o) => ({ id: o.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const order = findOrder(id);
  return { title: order ? `سفارش ${order.id}` : "سفارش یافت نشد" };
}

/** Progress differs by status, so the timeline is derived rather than fixed. */
function buildTimeline(status: string): TimelineStep[] {
  const order: string[] = [
    "credit_review",
    "finance_review",
    "collecting",
    "shipping",
    "delivered",
  ];
  const current = order.indexOf(status);
  const steps: { key: string; title: string; detail?: string }[] = [
    { key: "credit_review", title: "بررسی اعتبار", detail: "۲۱ آبان · ۱۰:۰۲ · تأیید خودکار" },
    { key: "finance_review", title: "تأیید مالی", detail: "علت توقف: تخفیف خارج از سقف" },
    { key: "collecting", title: "تخصیص انبار" },
    { key: "shipping", title: "ارسال" },
    { key: "delivered", title: "تحویل" },
  ];

  return [
    { title: "ثبت سفارش", detail: "۲۱ آبان · ۰۹:۱۴", state: "done" },
    ...steps.map((s, i) => ({
      title: s.title,
      detail: i <= current ? s.detail : undefined,
      state: (i < current ? "done" : i === current ? "now" : "pending") as
        | "done"
        | "now"
        | "pending",
    })),
  ];
}

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = findOrder(id);
  if (!order) notFound();

  const cancellable = order.status !== "delivered" && order.status !== "cancelled";

  return (
    <>
      <PageHeader
        title={
          <>
            سفارش <span className="num">{order.id}</span>
          </>
        }
        subtitle={`ثبت ${order.date} ۱۴۰۴ · ${order.payment}`}
        actions={
          <>
            <Button>دانلود پیش‌فاکتور</Button>
            <Button>سفارش مجدد</Button>
            <Button href="/portal/orders">بازگشت</Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[2fr_1fr]">
        <div className="flex flex-col gap-3.5">
          <Card padded={false}>
            <TableWrap caption={`اقلام سفارش ${order.id}`}>
              <Thead>
                <Tr>
                  <Th>کالا</Th>
                  <Th>سفارش</Th>
                  <Th>تأییدشده</Th>
                  <Th>ارسال‌شده</Th>
                  <Th>قیمت واحد</Th>
                  <Th>جمع</Th>
                </Tr>
              </Thead>
              <Tbody>
                <Tr>
                  <Td>نام کالا نمونه ۱</Td>
                  <Td numeric>۵</Td>
                  <Td numeric>۵</Td>
                  <Td numeric>۵</Td>
                  <Td numeric>{formatRial(1_240_000)}</Td>
                  <Td numeric>{formatRial(5_890_000)}</Td>
                </Tr>
                <Tr>
                  <Td>نام کالا نمونه ۲</Td>
                  <Td numeric>۱۲</Td>
                  <Td numeric>۸</Td>
                  <Td numeric>۸</Td>
                  <Td numeric>{formatRial(890_000)}</Td>
                  <Td numeric>{formatRial(6_764_000)}</Td>
                </Tr>
                <Tr>
                  <Td colSpan={6} className="whitespace-normal">
                    <Chip tone="warn">
                      ۴ عدد از کالای نمونه ۲ در صف انتظار تأمین است
                    </Chip>
                  </Td>
                </Tr>
              </Tbody>
            </TableWrap>
          </Card>

          <Card>
            <CardTitle>محموله‌ها</CardTitle>
            <Rows>
              <Row
                title="محمولهٔ ۱ · بارنامه ۴۴۱۲"
                subtitle="۱۳ ردیف · باربری نمونه · ارسال ۲۴ آبان"
                end={
                  <>
                    <Chip tone="ok">تحویل شده</Chip>
                    <Button size="sm">رهگیری</Button>
                  </>
                }
              />
              <Row
                title="محمولهٔ ۲"
                subtitle="۴ عدد در انتظار تأمین"
                end={<Chip tone="warn">در صف</Chip>}
              />
            </Rows>
          </Card>
        </div>

        <div className="flex flex-col gap-3.5">
          <Card>
            <CardTitle
              right={
                <Chip tone={orderStatusTone[order.status]}>
                  {orderStatusLabel[order.status]}
                </Chip>
              }
            >
              وضعیت
            </CardTitle>
            <Timeline steps={buildTimeline(order.status)} />
          </Card>

          <Card>
            <CardTitle>خلاصهٔ مالی</CardTitle>
            <KV label="جمع کالا" value={formatRial(order.amount / 1.09)} />
            <KV label="مالیات" value={formatRial(order.amount - order.amount / 1.09)} />
            <KV label="جمع" value={formatRial(order.amount)} total />
            <Split>
              <Chip>فاکتور رسمی: صادر نشده</Chip>
            </Split>
          </Card>

          {cancellable && (
            <Card muted>
              <CardTitle>درخواست لغو</CardTitle>
              <Button size="sm">درخواست لغو سفارش</Button>
              <span className="text-[11.5px] text-ink3">
                تا قبل از تخصیص انبار امکان‌پذیر است
              </span>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
