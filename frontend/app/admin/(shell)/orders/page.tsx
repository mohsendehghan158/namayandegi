import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { TableWrap, Thead, Tbody, Tr, Th, Td, LinkRow } from "@/components/ui/Table";
import { FiltersBar, FilterPill, Pager } from "@/components/ui/Misc";
import { formatRial, toPersianDigits } from "@/lib/format";
import { adminOrders } from "@/lib/data/admin";

export const metadata: Metadata = { title: "سفارش‌ها" };

export default async function AdminOrdersPage() {
  const orders = await adminOrders();

  return (
    <>
      <PageHeader
        title="سفارش‌ها"
        actions={
          <>
            <Button>خروجی اکسل</Button>
            <Button variant="primary">ثبت سفارش از طرف نماینده</Button>
          </>
        }
      />
      <FiltersBar>
        <FilterPill>وضعیت</FilterPill>
        <FilterPill>نماینده</FilterPill>
        <FilterPill>کارشناس فروش</FilterPill>
        <FilterPill>منطقه</FilterPill>
        <FilterPill>بازهٔ تاریخ</FilterPill>
        <FilterPill>انبار</FilterPill>
      </FiltersBar>
      <TableWrap>
        <Thead>
          <Tr>
            <Th>شماره</Th>
            <Th>تاریخ</Th>
            <Th>ردیف</Th>
            <Th>مبلغ</Th>
            <Th>وضعیت</Th>
          </Tr>
        </Thead>
        <Tbody>
          {orders.map((o) => (
            <LinkRow key={o.slug} href={`/admin/orders/${o.slug}`}>
              <Td className="font-mono">{o.id}</Td>
              <Td>{o.date}</Td>
              <Td numeric>{toPersianDigits(o.rows)}</Td>
              <Td numeric>{formatRial(o.amount)}</Td>
              <Td><Chip tone={o.tone}>{o.status}</Chip></Td>
            </LinkRow>
          ))}
        </Tbody>
      </TableWrap>
      <Pager page={1} totalPages={1} summary={`${toPersianDigits(orders.length)} سفارش`} />
    </>
  );
}
