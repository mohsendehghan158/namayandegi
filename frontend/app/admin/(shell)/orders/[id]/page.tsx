import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { Timeline } from "@/components/ui/Timeline";
import { EmptyState, KV, Split } from "@/components/ui/Misc";
import { OrderTransition } from "@/components/admin/OrderTransition";
import { formatRial, toPersianDigits } from "@/lib/format";
import { adminOrders as mockAdminOrders } from "@/lib/mock";
import { adminOrder } from "@/lib/data/admin";

// با بک‌اند فعال این صفحه کوکی نشست می‌خواند، پس داینامیک است و این فهرست
// نادیده گرفته می‌شود. تنها مصرفش ساختِ پیش‌نمایش ایستاست که سرور ندارد.
export function generateStaticParams() {
  return mockAdminOrders.map((order) => ({ id: order.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const order = await adminOrder(id);

  return { title: order ? `سفارش ${order.id}` : "سفارش یافت نشد" };
}

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = await adminOrder(id);
  if (!order) notFound();

  const tax = order.amount - order.subtotal + order.discount;

  return (
    <>
      <PageHeader
        title={
          <>
            سفارش <span className="num">{order.id}</span>
          </>
        }
        subtitle={`ثبت ${order.date} · ${order.paymentTerm}`}
        actions={<Chip tone={order.tone}>{order.status}</Chip>}
      />

      {order.creditBlockReason && (
        <Card className="border-stop bg-stop-soft">
          <Split>
            <Chip tone="stop">بلاک اعتباری</Chip>
            <span className="text-[12.5px]">{order.creditBlockReason}</span>
          </Split>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[2fr_1fr]">
        <div className="flex flex-col gap-3.5">
          <Card padded={false}>
            <TableWrap caption={`اقلام سفارش ${order.id}`}>
              <Thead>
                <Tr>
                  <Th>کالا</Th>
                  <Th>SKU</Th>
                  <Th>تعداد</Th>
                  <Th>قیمت واحد</Th>
                  <Th>جمع</Th>
                </Tr>
              </Thead>
              <Tbody>
                {order.lines.map((line) => (
                  <Tr key={line.sku}>
                    <Td>{line.name}</Td>
                    <Td className="font-mono">{line.sku}</Td>
                    <Td numeric>{toPersianDigits(line.quantity)}</Td>
                    <Td numeric>{formatRial(line.unitPrice)}</Td>
                    <Td numeric>{formatRial(line.lineTotal)}</Td>
                  </Tr>
                ))}
                {order.lines.length === 0 && (
                  <Tr>
                    <Td colSpan={5}>ردیفی ثبت نشده است.</Td>
                  </Tr>
                )}
              </Tbody>
            </TableWrap>
          </Card>

          <Card>
            <CardTitle>تاریخچهٔ وضعیت</CardTitle>
            {order.timeline.length === 0 ? (
              <EmptyState>هنوز تغییر وضعیتی ثبت نشده است.</EmptyState>
            ) : (
              <Timeline
                steps={order.timeline.map((step, index) => ({
                  title: step.to,
                  detail: [step.at, step.reason].filter(Boolean).join(" · "),
                  state: index === order.timeline.length - 1 ? "now" : "done",
                }))}
              />
            )}
          </Card>

          {order.note && (
            <Card>
              <CardTitle>یادداشت نماینده</CardTitle>
              <p className="m-0 text-[12.5px] text-ink2">{order.note}</p>
            </Card>
          )}
        </div>

        <div className="flex flex-col gap-3.5">
          <Card>
            <CardTitle>اقدام</CardTitle>
            <OrderTransition orderId={order.slug} allowed={order.allowedTransitions} />
          </Card>

          <Card>
            <CardTitle>خلاصهٔ مالی</CardTitle>
            <KV label="جمع کالا" value={formatRial(order.subtotal)} />
            {order.discount > 0 && (
              <KV label="تخفیف" value={formatRial(-order.discount)} />
            )}
            {tax > 0 && <KV label="مالیات" value={formatRial(tax)} />}
            <KV label="جمع" value={formatRial(order.amount)} total />
          </Card>
        </div>
      </div>
    </>
  );
}
