import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { TableWrap, Thead, Tbody, Tr, Th, Td, LinkRow } from "@/components/ui/Table";
import { FiltersBar, FilterPill } from "@/components/ui/Misc";
import { formatRial, toPersianDigits } from "@/lib/format";
import { quotes, quoteStatusLabel, quoteStatusTone } from "@/lib/mock-features";

export const metadata: Metadata = { title: "استعلام‌های قیمت" };

export default function AdminQuotesPage() {
  const waiting = quotes.filter((q) => q.status === "submitted").length;

  return (
    <>
      <PageHeader
        title="استعلام‌های قیمت"
        subtitle={`${toPersianDigits(waiting)} استعلام در انتظار قیمت‌گذاری`}
        actions={<Button>خروجی اکسل</Button>}
      />

      <FiltersBar>
        <FilterPill>وضعیت</FilterPill>
        <FilterPill>نماینده</FilterPill>
        <FilterPill>کارشناس</FilterPill>
        <FilterPill>بازهٔ تاریخ</FilterPill>
      </FiltersBar>

      <TableWrap caption="استعلام‌های قیمت دریافت‌شده">
        <Thead>
          <Tr>
            <Th>شماره</Th>
            <Th>نماینده</Th>
            <Th>تاریخ</Th>
            <Th>اقلام</Th>
            <Th>مبلغ درخواستی</Th>
            <Th>مبلغ پیشنهادی</Th>
            <Th>اعتبار تا</Th>
            <Th>وضعیت</Th>
          </Tr>
        </Thead>
        <Tbody>
          {quotes.map((q) => (
            <LinkRow key={q.slug} href={`/admin/quotes/${q.slug}`}>
              <Td className="font-mono">{q.id}</Td>
              <Td>{q.dealer}</Td>
              <Td>{q.createdAt}</Td>
              <Td numeric>{q.lines.length}</Td>
              <Td numeric>{formatRial(q.requestedTotal)}</Td>
              <Td numeric>{q.quotedTotal ? formatRial(q.quotedTotal) : "—"}</Td>
              <Td>{q.validUntil ?? "—"}</Td>
              <Td>
                <Chip tone={quoteStatusTone[q.status]}>
                  {quoteStatusLabel[q.status]}
                </Chip>
              </Td>
            </LinkRow>
          ))}
        </Tbody>
      </TableWrap>
    </>
  );
}
