import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Tabs } from "@/components/ui/Tabs";
import { TableWrap, Thead, Tbody, Tr, Th, Td, LinkRow } from "@/components/ui/Table";
import { EmptyState, FiltersBar, FilterPill, Pager } from "@/components/ui/Misc";
import { formatRial } from "@/lib/format";
import { orderStatusTone, type OrderStatus } from "@/lib/mock";
import { portalOrders, type OrderRow } from "@/lib/data/portal";

export const metadata: Metadata = { title: "سفارش‌های من" };

function OrdersTable({ rows }: { rows: OrderRow[] }) {
  if (rows.length === 0) {
    return <EmptyState>سفارشی در این وضعیت ندارید.</EmptyState>;
  }

  return (
    <>
      <FiltersBar>
        <FilterPill>بازهٔ تاریخ</FilterPill>
        <FilterPill>مبلغ</FilterPill>
        <FilterPill>کالا</FilterPill>
        <FilterPill>شمارهٔ سفارش</FilterPill>
      </FiltersBar>
      <TableWrap>
        <Thead>
          <Tr>
            <Th>شماره</Th>
            <Th>تاریخ</Th>
            <Th>ردیف</Th>
            <Th>مبلغ</Th>
            <Th>پرداخت</Th>
            <Th>وضعیت</Th>
            <Th>تحویل</Th>
            <Th></Th>
          </Tr>
        </Thead>
        <Tbody>
          {rows.map((o) => (
            <LinkRow key={o.slug} href={`/portal/orders/${o.slug}`}>
              <Td className="font-mono">{o.id}</Td>
              <Td>{o.date}</Td>
              <Td numeric>{o.rows}</Td>
              <Td numeric>{formatRial(o.amount)}</Td>
              <Td>{o.payment}</Td>
              <Td>
                <Chip tone={orderStatusTone[o.status]}>{o.statusLabel}</Chip>
              </Td>
              <Td>{o.delivery}</Td>
              <Td>›</Td>
            </LinkRow>
          ))}
        </Tbody>
      </TableWrap>
      <Pager page={1} totalPages={1} />
    </>
  );
}

/** تب‌ها روی همان یک بار خواندن فیلتر می‌شوند، نه شش درخواست جدا. */
const tabFilters: Array<{ label: string; statuses: OrderStatus[] | null }> = [
  { label: "همه", statuses: null },
  { label: "در انتظار تأیید", statuses: ["credit_review", "finance_review"] },
  { label: "در حال آماده‌سازی", statuses: ["collecting"] },
  { label: "ارسال‌شده", statuses: ["shipping"] },
  { label: "تحویل‌شده", statuses: ["delivered"] },
  { label: "لغوشده", statuses: ["cancelled"] },
];

export default async function OrdersPage() {
  const orders = await portalOrders();

  return (
    <>
      <PageHeader title="سفارش‌های من" actions={<Button>خروجی اکسل</Button>} />
      <Tabs
        tabs={tabFilters.map(({ label, statuses }) => ({
          label,
          content: (
            <OrdersTable
              rows={
                statuses === null
                  ? orders
                  : orders.filter((order) => statuses.includes(order.status))
              }
            />
          ),
        }))}
      />
    </>
  );
}
