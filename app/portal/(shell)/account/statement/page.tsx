import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Stat } from "@/components/ui/Stat";
import { Tabs } from "@/components/ui/Tabs";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { Rows, Row } from "@/components/ui/Rows";
import { formatRial } from "@/lib/format";
import { statementEntries, upcomingDue } from "@/lib/mock";

export const metadata: Metadata = { title: "کارت حساب" };

function LedgerTable() {
  return (
    <TableWrap>
      <Thead>
        <Tr>
          <Th>تاریخ</Th>
          <Th>شرح</Th>
          <Th>مرجع</Th>
          <Th>بدهکار</Th>
          <Th>بستانکار</Th>
          <Th>مانده</Th>
        </Tr>
      </Thead>
      <Tbody>
        {statementEntries.map((e) => (
          <Tr key={e.ref}>
            <Td>{e.date}</Td>
            <Td>{e.desc}</Td>
            <Td className="font-mono">{e.ref}</Td>
            <Td numeric>{e.debit ? formatRial(e.debit) : "—"}</Td>
            <Td numeric>{e.credit ? formatRial(e.credit) : "—"}</Td>
            <Td numeric>{formatRial(e.balance)}</Td>
          </Tr>
        ))}
      </Tbody>
    </TableWrap>
  );
}

export default function StatementPage() {
  return (
    <>
      <PageHeader
        title="کارت حساب"
        subtitle="مانده و گردش مالی نمایندگی"
        actions={
          <>
            <Button>خروجی اکسل</Button>
            <Button>صورت‌حساب PDF</Button>
            <Button variant="primary" href="/portal/account/pay">ثبت پرداخت</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Stat label="مانده بدهکار" value={formatRial(183_500_000)} />
        <Stat label="سررسید گذشته" value={formatRial(12_000_000)} detail="۱ فاکتور" />
        <Stat label="چک در جریان" value={formatRial(45_000_000)} detail="۲ فقره" />
        <Stat label="اعتبار آزاد" value={formatRial(42_000_000)} />
      </div>

      <Tabs
        tabs={[
          { label: "گردش حساب", content: <LedgerTable /> },
          { label: "فاکتورها", content: <LedgerTable /> },
          { label: "پرداخت‌ها", content: <LedgerTable /> },
          { label: "چک‌ها", content: <LedgerTable /> },
        ]}
      />

      <Card muted>
        <CardTitle>سررسیدهای پیش‌رو</CardTitle>
        <Rows>
          {upcomingDue.map((d) => (
            <Row
              key={d.invoice}
              title={<>فاکتور <span className="font-mono">{d.invoice}</span></>}
              subtitle={d.due}
              end={
                <>
                  <Chip tone={d.tone}>{d.label}</Chip>
                  <b className="num">{formatRial(d.amount)}</b>
                  <Button size="sm" href="/portal/account/pay">پرداخت</Button>
                </>
              }
            />
          ))}
        </Rows>
      </Card>
    </>
  );
}
