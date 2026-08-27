import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { Stat } from "@/components/ui/Stat";
import { EmptyState } from "@/components/ui/Misc";
import { RegisterChequeForm } from "@/components/portal/RegisterChequeForm";
import { formatRial, toPersianDigits } from "@/lib/format";
import { cheques } from "@/lib/data/portal";

export const metadata: Metadata = { title: "چک‌های من" };

/** وضعیت‌های پایانی، همان‌هایی که دیگر «در جریان» نیستند. */
const settled = new Set(["cashed", "bounced", "returned"]);

const tone: Record<string, "ok" | "warn" | "stop" | "default"> = {
  cashed: "ok",
  confirmed: "ok",
  inquired: "default",
  pending: "warn",
  bounced: "stop",
  returned: "stop",
};

export default async function ChecksPage() {
  const mine = await cheques();
  const open = mine.filter((cheque) => !settled.has(cheque.status));
  const inFlight = open.reduce((sum, cheque) => sum + cheque.amount, 0);
  const nearest = open[0];

  return (
    <>
      <PageHeader
        title="چک‌های من"
        subtitle="چک‌های ثبت‌شده در سامانهٔ صیاد و وضعیت وصول آن‌ها"
      />

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-3">
        <Stat label="چک در جریان" value={formatRial(inFlight)} detail="ریال" />
        <Stat label="تعداد چک باز" value={toPersianDigits(open.length)} detail="فقره" />
        <Stat
          label="نزدیک‌ترین سررسید"
          value={nearest?.due ?? "—"}
          detail={nearest ? `${formatRial(nearest.amount)} ریال` : "چک بازی نیست"}
        />
      </div>

      {mine.length === 0 ? (
        <EmptyState>هنوز چکی ثبت نکرده‌اید.</EmptyState>
      ) : (
        <TableWrap caption="چک‌های ثبت‌شده">
          <Thead>
            <Tr>
              <Th>شناسهٔ صیاد</Th>
              <Th>بانک</Th>
              <Th>مبلغ</Th>
              <Th>سررسید</Th>
              <Th>وضعیت</Th>
            </Tr>
          </Thead>
          <Tbody>
            {mine.map((cheque) => (
              <Tr key={cheque.sayadId}>
                <Td className="num">{cheque.sayadId}</Td>
                <Td>{cheque.bank}</Td>
                <Td numeric>{formatRial(cheque.amount)}</Td>
                <Td>{cheque.due}</Td>
                <Td>
                  <Chip tone={tone[cheque.status] ?? "default"}>{cheque.statusLabel}</Chip>
                </Td>
              </Tr>
            ))}
          </Tbody>
        </TableWrap>
      )}

      <Card>
        <CardTitle>ثبت چک در سامانهٔ صیاد</CardTitle>
        <RegisterChequeForm />
      </Card>
    </>
  );
}
