import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Tabs } from "@/components/ui/Tabs";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { Rows, Row } from "@/components/ui/Rows";
import { formatRial } from "@/lib/format";
import { creditBlocks, agingBuckets } from "@/lib/mock";

export const metadata: Metadata = { title: "اعتبار و بلاک‌ها" };

function BlocksTab() {
  return (
    <TableWrap>
      <Thead>
        <Tr>
          <Th>نماینده</Th>
          <Th>نوع بلاک</Th>
          <Th>مبلغ درگیر</Th>
          <Th>از تاریخ</Th>
          <Th>سفارش متوقف</Th>
          <Th>اقدام</Th>
        </Tr>
      </Thead>
      <Tbody>
        {creditBlocks.map((b) => (
          <Tr key={b.dealer}>
            <Td>{b.dealer}</Td>
            <Td><Chip tone="stop">{b.type}</Chip></Td>
            <Td numeric>{formatRial(b.amount)}</Td>
            <Td>{b.since}</Td>
            <Td numeric>{b.blockedOrders}</Td>
            <Td>
              <Button size="sm">{b.type === "چک برگشتی" ? "بررسی" : "آزادسازی"}</Button>
              {b.type === "عبور از سقف" && <> <Button size="sm">افزایش سقف</Button></>}
            </Td>
          </Tr>
        ))}
      </Tbody>
    </TableWrap>
  );
}

export default function CreditPage() {
  return (
    <>
      <PageHeader title="اعتبار و بلاک‌ها" actions={<Button>گزارش سنی مطالبات</Button>} />
      <Tabs
        tabs={[
          { label: "بلاک‌های فعال", badge: <Chip tone="stop">۵</Chip>, content: <BlocksTab /> },
          { label: "سقف اعتبار", content: <Card>مدیریت سقف اعتباری هر نماینده</Card> },
          { label: "آنالیز سنی", content: <Card>جزئیات سررسید فاکتورها</Card> },
          { label: "تاریخچهٔ آزادسازی", content: <Card>تاریخچهٔ آزادسازی بلاک‌های اعتباری</Card> },
        ]}
      />

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
        <Card>
          <CardTitle>آنالیز سنی مطالبات</CardTitle>
          <TableWrap>
            <Thead>
              <Tr>
                <Th>بازه</Th>
                <Th>مبلغ</Th>
                <Th>نماینده</Th>
              </Tr>
            </Thead>
            <Tbody>
              {agingBuckets.map((a) => (
                <Tr key={a.range}>
                  <Td>{a.range}</Td>
                  <Td numeric>{formatRial(a.amount)}</Td>
                  <Td numeric>{a.dealers}</Td>
                </Tr>
              ))}
            </Tbody>
          </TableWrap>
        </Card>
        <Card muted>
          <CardTitle right="فاز ۲">یادآوری خودکار</CardTitle>
          <Rows>
            <Row title="۳ روز قبل از سررسید" subtitle="پیامک به مالک و حسابدار" end={<Chip tone="ok">فعال</Chip>} />
            <Row title="روز سررسید" subtitle="پیامک + اعلان" end={<Chip tone="ok">فعال</Chip>} />
            <Row title="۷ روز پس از سررسید" subtitle="پیامک + اطلاع به کارشناس" end={<Chip tone="ok">فعال</Chip>} />
          </Rows>
        </Card>
      </div>
    </>
  );
}
