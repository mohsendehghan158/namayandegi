import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Tabs } from "@/components/ui/Tabs";
import { TableWrap, Thead, Tbody, Tr, Th, Td, LinkRow } from "@/components/ui/Table";
import { FiltersBar, FilterPill, Pager } from "@/components/ui/Misc";
import { formatRial } from "@/lib/format";
import { orders, orderStatusLabel, orderStatusTone } from "@/lib/mock";

export const metadata: Metadata = { title: "سفارش‌های من" };

function OrdersTable() {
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
          {orders.map((o) => (
            <LinkRow key={o.id} href={`/portal/orders/${o.slug}`}>
              <Td className="font-mono">{o.id}</Td>
              <Td>{o.date}</Td>
              <Td numeric>{o.rows}</Td>
              <Td numeric>{formatRial(o.amount)}</Td>
              <Td>{o.payment}</Td>
              <Td>
                <Chip tone={orderStatusTone[o.status]}>{orderStatusLabel[o.status]}</Chip>
              </Td>
              <Td>{o.delivery}</Td>
              <Td>›</Td>
            </LinkRow>
          ))}
        </Tbody>
      </TableWrap>
      <Pager page={1} totalPages={2} />
    </>
  );
}

export default function OrdersPage() {
  return (
    <>
      <PageHeader title="سفارش‌های من" actions={<Button>خروجی اکسل</Button>} />
      <Tabs
        tabs={[
          { label: "همه", content: <OrdersTable /> },
          { label: "در انتظار تأیید", content: <OrdersTable /> },
          { label: "در حال آماده‌سازی", content: <OrdersTable /> },
          { label: "ارسال‌شده", content: <OrdersTable /> },
          { label: "تحویل‌شده", content: <OrdersTable /> },
          { label: "لغوشده", content: <OrdersTable /> },
        ]}
      />
    </>
  );
}
