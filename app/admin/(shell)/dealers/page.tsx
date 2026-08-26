import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { TableWrap, Thead, Tbody, Tr, Th, Td, LinkRow } from "@/components/ui/Table";
import { FiltersBar, FilterPill, Pager } from "@/components/ui/Misc";
import { formatRial } from "@/lib/format";
import { adminDealers } from "@/lib/mock";

export const metadata: Metadata = { title: "نمایندگان" };

export default function DealersPage() {
  return (
    <>
      <PageHeader
        title="نمایندگان"
        subtitle="۸۴ نمایندگی فعال · ۶ تعلیق"
        actions={
          <>
            <Button>خروجی اکسل</Button>
            <Button variant="primary">افزودن نماینده</Button>
          </>
        }
      />
      <FiltersBar>
        <FilterPill>سطح</FilterPill>
        <FilterPill>وضعیت</FilterPill>
        <FilterPill>استان</FilterPill>
        <FilterPill>کارشناس فروش</FilterPill>
        <Chip tone="stop">فقط دارای معوقه</Chip>
      </FiltersBar>
      <TableWrap>
        <Thead>
          <Tr>
            <Th>نام</Th>
            <Th>کد</Th>
            <Th>سطح</Th>
            <Th>استان</Th>
            <Th>کارشناس</Th>
            <Th>خرید ۳ ماه</Th>
            <Th>مانده</Th>
            <Th>معوق</Th>
            <Th>وضعیت</Th>
          </Tr>
        </Thead>
        <Tbody>
          {adminDealers.map((d) => (
            <LinkRow key={d.id} href={`/admin/dealers/${d.id}`}>
              <Td>{d.name}</Td>
              <Td className="font-mono">{d.id}</Td>
              <Td>{d.level}</Td>
              <Td>{d.province}</Td>
              <Td>{d.rep}</Td>
              <Td numeric>{formatRial(d.purchase3m)}</Td>
              <Td numeric>{formatRial(d.balance)}</Td>
              <Td numeric>{formatRial(d.overdue)}</Td>
              <Td><Chip tone={d.tone}>{d.status}</Chip></Td>
            </LinkRow>
          ))}
        </Tbody>
      </TableWrap>
      <Pager page={1} totalPages={4} summary="۱ تا ۲۵ از ۹۰" />
    </>
  );
}
