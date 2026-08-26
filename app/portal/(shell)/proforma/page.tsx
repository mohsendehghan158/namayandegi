import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { formatRial } from "@/lib/format";
import { proformas } from "@/lib/mock";

export const metadata: Metadata = { title: "پیش‌فاکتورها" };

export default function ProformaPage() {
  return (
    <>
      <PageHeader
        title="پیش‌فاکتورها"
        subtitle="پیش‌فاکتور تا پایان اعتبار، قیمت را قفل نگه می‌دارد"
      />
      <TableWrap>
        <Thead>
          <Tr>
            <Th>شماره</Th>
            <Th>تاریخ</Th>
            <Th>مبلغ</Th>
            <Th>اعتبار تا</Th>
            <Th>وضعیت</Th>
            <Th></Th>
          </Tr>
        </Thead>
        <Tbody>
          {proformas.map((p) => (
            <Tr key={p.id}>
              <Td className="font-mono">{p.id}</Td>
              <Td>{p.date}</Td>
              <Td numeric>{formatRial(p.amount)}</Td>
              <Td>{p.validUntil}</Td>
              <Td>
                <Chip tone={p.valid ? "ok" : "stop"}>{p.valid ? "معتبر" : "منقضی"}</Chip>
              </Td>
              <Td>
                {p.valid ? (
                  <Button size="sm" href="/portal/checkout">تبدیل به سفارش</Button>
                ) : (
                  <Button size="sm">قیمت‌گیری مجدد</Button>
                )}{" "}
                {p.valid && <Button size="sm">PDF</Button>}
              </Td>
            </Tr>
          ))}
        </Tbody>
      </TableWrap>
    </>
  );
}
