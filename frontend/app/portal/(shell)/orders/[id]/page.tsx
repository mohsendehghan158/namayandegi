import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { Timeline, type TimelineStep } from "@/components/ui/Timeline";
import { KV, Split } from "@/components/ui/Misc";
import { CancelOrderButton } from "@/components/portal/CancelOrderButton";
import { formatRial, toPersianDigits } from "@/lib/format";
import { orderStatusTone } from "@/lib/mock";
import { orders as mockOrders } from "@/lib/mock";
import { portalOrder, type OrderDetail } from "@/lib/data/portal";

// با بک‌اند فعال این صفحه کوکی نشست می‌خواند، پس داینامیک است و این فهرست
// نادیده گرفته می‌شود. تنها مصرفش ساختِ پیش‌نمایش ایستاست که سرور ندارد.
export function generateStaticParams() {
  return mockOrders.map((order) => ({ id: order.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const order = await portalOrder(id);

  return { title: order ? `سفارش ${order.id}` : "سفارش یافت نشد" };
}

/** پیشرفت از روی خط زمانی واقعی سفارش ساخته می‌شود، نه فهرست ثابت. */
function buildTimeline(order: OrderDetail): TimelineStep[] {
  const stages = [
    { key: "credit_review", title: "بررسی اعتبار" },
    { key: "finance_review", title: "تأیید مالی" },
    { key: "collecting", title: "تخصیص انبار" },
    { key: "shipping", title: "ارسال" },
    { key: "delivered", title: "تحویل" },
  ];

  const seen = new Map(order.timeline.map((step) => [step.to, step]));
  const current = stages.findIndex((stage) => stage.key === order.status);

  return [
    { title: "ثبت سفارش", detail: order.date, state: "done" },
    ...stages.map((stage, index) => {
      const record = seen.get(stage.key);

      return {
        title: stage.title,
        detail: record ? [record.at, record.reason].filter(Boolean).join(" · ") : undefined,
        state: (index < current ? "done" : index === current ? "now" : "pending") as
          | "done"
          | "now"
          | "pending",
      };
    }),
  ];
}

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await portalOrder(id);
  if (!order) notFound();

  const cancellable = order.status !== "delivered" && order.status !== "cancelled";
  const tax = order.amount - order.subtotal + order.discount;

  return (
    <>
      <PageHeader
        title={
          <>
            سفارش <span className="num">{order.id}</span>
          </>
        }
        subtitle={`ثبت ${order.date} · ${order.payment}`}
        actions={
          <>
            <Button>دانلود پیش‌فاکتور</Button>
            <Button>سفارش مجدد</Button>
            <Button href="/portal/orders">بازگشت</Button>
          </>
        }
      />

      {order.creditBlockReason && (
        <Chip tone="stop">علت توقف اعتباری: {order.creditBlockReason}</Chip>
      )}

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[2fr_1fr]">
        <div className="flex flex-col gap-3.5">
          <Card padded={false}>
            <TableWrap caption={`اقلام سفارش ${order.id}`}>
              <Thead>
                <Tr>
                  <Th>کالا</Th>
                  <Th>سفارش</Th>
                  <Th>ارسال‌شده</Th>
                  <Th>قیمت واحد</Th>
                  <Th>جمع</Th>
                </Tr>
              </Thead>
              <Tbody>
                {order.lines.map((line) => (
                  <Tr key={line.sku}>
                    <Td>{line.name}</Td>
                    <Td numeric>{toPersianDigits(line.quantity)}</Td>
                    <Td numeric>{toPersianDigits(line.delivered)}</Td>
                    <Td numeric>{formatRial(line.unitPrice)}</Td>
                    <Td numeric>{formatRial(line.lineTotal)}</Td>
                  </Tr>
                ))}
                {order.lines.length === 0 && (
                  <Tr>
                    <Td colSpan={5} className="whitespace-normal">
                      ردیفی برای این سفارش ثبت نشده است.
                    </Td>
                  </Tr>
                )}
              </Tbody>
            </TableWrap>
          </Card>

          {order.note && (
            <Card>
              <CardTitle>یادداشت سفارش</CardTitle>
              <p className="m-0 text-[12.5px] text-ink2">{order.note}</p>
            </Card>
          )}
        </div>

        <div className="flex flex-col gap-3.5">
          <Card>
            <CardTitle
              right={<Chip tone={orderStatusTone[order.status]}>{order.statusLabel}</Chip>}
            >
              وضعیت
            </CardTitle>
            <Timeline steps={buildTimeline(order)} />
          </Card>

          <Card>
            <CardTitle>خلاصهٔ مالی</CardTitle>
            <KV label="جمع کالا" value={formatRial(order.subtotal)} />
            {order.discount > 0 && (
              <KV label="تخفیف" value={formatRial(-order.discount)} />
            )}
            {tax > 0 && <KV label="مالیات" value={formatRial(tax)} />}
            <KV label="جمع" value={formatRial(order.amount)} total />
            <Split>
              <Chip>فاکتور رسمی: پس از تحویل صادر می‌شود</Chip>
            </Split>
          </Card>

          {cancellable && (
            <Card muted>
              <CardTitle>درخواست لغو</CardTitle>
              <CancelOrderButton orderId={order.slug} />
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
