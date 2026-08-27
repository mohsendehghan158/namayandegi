import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Stat } from "@/components/ui/Stat";
import { Tabs } from "@/components/ui/Tabs";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { Rows, Row } from "@/components/ui/Rows";
import { formatRial, toPersianDigits } from "@/lib/format";
import {
  cheques,
  creditCard,
  invoices,
  statement,
  type StatementRow,
} from "@/lib/data/portal";

export const metadata: Metadata = { title: "کارت حساب" };

function LedgerTable({ entries }: { entries: StatementRow[] }) {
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
        {entries.map((e, index) => (
          <Tr key={index}>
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

export default async function StatementPage() {
  const [credit, entries, openInvoices, openCheques] = await Promise.all([
    creditCard(),
    statement(),
    invoices(),
    cheques(),
  ]);

  const overdueInvoices = openInvoices.filter((invoice) => invoice.outstanding > 0);
  const chequesInFlight = openCheques.reduce((sum, cheque) => sum + cheque.amount, 0);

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
        <Stat label="مانده بدهکار" value={formatRial(credit.invoiced)} />
        <Stat
          label="سررسید گذشته"
          value={formatRial(credit.overdue)}
          detail={`${toPersianDigits(overdueInvoices.length)} فاکتور باز`}
        />
        <Stat
          label="چک در جریان"
          value={formatRial(chequesInFlight)}
          detail={`${toPersianDigits(openCheques.length)} فقره`}
        />
        <Stat label="اعتبار آزاد" value={formatRial(credit.free)} />
      </div>

      <Tabs
        tabs={[
          { label: "گردش حساب", content: <LedgerTable entries={entries} /> },
          {
            label: "مصرف اعتبار",
            content: <LedgerTable entries={entries.filter((e) => e.debit > 0)} />,
          },
          {
            label: "آزادسازی اعتبار",
            content: <LedgerTable entries={entries.filter((e) => e.credit > 0)} />,
          },
        ]}
      />

      <Card muted>
        <CardTitle>سررسیدهای پیش‌رو</CardTitle>
        <Rows>
          {overdueInvoices.map((invoice) => (
            <Row
              key={invoice.id}
              title={<>فاکتور <span className="font-mono">{invoice.number}</span></>}
              subtitle={`سررسید ${invoice.due}`}
              end={
                <>
                  <Chip tone={invoice.settled > 0 ? "warn" : "stop"}>
                    {invoice.settled > 0 ? "پرداخت جزئی" : "پرداخت‌نشده"}
                  </Chip>
                  <b className="num">{formatRial(invoice.outstanding)}</b>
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
