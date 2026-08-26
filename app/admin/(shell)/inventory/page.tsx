import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Tabs } from "@/components/ui/Tabs";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { Rows, Row } from "@/components/ui/Rows";
import { FiltersBar, FilterPill } from "@/components/ui/Misc";
import { inventory, expiringReservations } from "@/lib/mock";

export const metadata: Metadata = { title: "موجودی و رزرو" };

function StockTab() {
  return (
    <>
      <FiltersBar>
        <FilterPill>انبار</FilterPill>
        <FilterPill>گروه کالا</FilterPill>
        <Chip tone="stop">فقط کمتر از حد سفارش</Chip>
      </FiltersBar>
      <TableWrap>
        <Thead>
          <Tr>
            <Th>کالا</Th>
            <Th>انبار مرکزی</Th>
            <Th>انبار شمال</Th>
            <Th>انبار جنوب</Th>
            <Th>رزروشده</Th>
            <Th>قابل فروش</Th>
            <Th>در راه</Th>
          </Tr>
        </Thead>
        <Tbody>
          {inventory.map((i) => (
            <Tr key={i.name}>
              <Td>{i.name}</Td>
              <Td numeric>{i.central}</Td>
              <Td numeric>{i.north}</Td>
              <Td numeric>{i.south}</Td>
              <Td numeric>{i.reserved}</Td>
              <Td numeric>{i.sellable}</Td>
              <Td numeric>{i.incoming}</Td>
            </Tr>
          ))}
        </Tbody>
      </TableWrap>
    </>
  );
}

export default function InventoryPage() {
  return (
    <>
      <PageHeader
        title="موجودی و رزرو"
        subtitle="۳ انبار · آخرین همگام‌سازی ۸ دقیقه پیش"
        actions={<Button>همگام‌سازی دستی</Button>}
      />
      <Tabs
        tabs={[
          { label: "موجودی", content: <StockTab /> },
          {
            label: "رزروها",
            badge: <Chip tone="warn">۱۱ منقضی‌شونده</Chip>,
            content: (
              <Card>
                <CardTitle>رزروهای منقضی‌شونده</CardTitle>
                <Rows>
                  {expiringReservations.map((r) => (
                    <Row
                      key={r.order}
                      title={<>سفارش <span className="font-mono">{r.order}</span> · {r.dealer}</>}
                      subtitle={r.detail}
                      end={
                        <>
                          <Button size="sm">تمدید</Button>
                          <Button size="sm">آزادسازی</Button>
                        </>
                      }
                    />
                  ))}
                </Rows>
              </Card>
            ),
          },
          { label: "کالای در راه", content: <Card>محموله‌های وارداتی و تولیدی در راه</Card> },
        ]}
      />
    </>
  );
}
