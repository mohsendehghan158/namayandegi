import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { TableWrap, Thead, Tbody, Tr, Th, Td, LinkRow } from "@/components/ui/Table";
import { FiltersBar, FilterPill, Pager } from "@/components/ui/Misc";
import { toPersianDigits } from "@/lib/format";
import { dealers } from "@/lib/data/admin";

export const metadata: Metadata = { title: "نمایندگان" };

export default async function DealersPage() {
  const rows = await dealers();
  const suspended = rows.filter((dealer) => dealer.tone !== "ok").length;

  return (
    <>
      <PageHeader
        title="نمایندگان"
        subtitle={`${toPersianDigits(rows.length - suspended)} نمایندگی فعال · ${toPersianDigits(suspended)} تعلیق یا بلاک`}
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
            <Th>عضویت از</Th>
            <Th>وضعیت</Th>
          </Tr>
        </Thead>
        <Tbody>
          {rows.map((d) => (
            <LinkRow key={d.id} href={`/admin/dealers/${d.id}`}>
              <Td>{d.name}</Td>
              <Td className="font-mono">{d.id}</Td>
              <Td>{d.level}</Td>
              <Td>{d.province}</Td>
              <Td>{d.rep}</Td>
              <Td>{d.joined}</Td>
              <Td><Chip tone={d.tone}>{d.status}</Chip></Td>
            </LinkRow>
          ))}
        </Tbody>
      </TableWrap>
      <Pager page={1} totalPages={1} summary={`${toPersianDigits(rows.length)} نمایندگی`} />
    </>
  );
}
