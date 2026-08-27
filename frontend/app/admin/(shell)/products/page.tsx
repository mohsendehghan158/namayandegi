import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { TableWrap, Thead, Tbody, Tr, Th, Td, LinkRow } from "@/components/ui/Table";
import { Thumb } from "@/components/ui/Rows";
import { FiltersBar, FilterPill } from "@/components/ui/Misc";
import { formatRial, toPersianDigits } from "@/lib/format";
import { adminProducts } from "@/lib/data/admin";

export const metadata: Metadata = { title: "کالاها" };

export default async function AdminProductsPage() {
  const products = await adminProducts();

  return (
    <>
      <PageHeader
        title="کالاها"
        subtitle={`${toPersianDigits(products.length)} کالا`}
        actions={
          <>
            <Button>ورود از اکسل</Button>
            <Button>همگام‌سازی با حسابداری</Button>
            <Button variant="primary" href="/admin/products/new">کالای جدید</Button>
          </>
        }
      />
      <FiltersBar>
        <FilterPill>گروه</FilterPill>
        <FilterPill>برند</FilterPill>
        <FilterPill>وضعیت</FilterPill>
        <FilterPill>چرخهٔ عمر</FilterPill>
      </FiltersBar>
      <TableWrap>
        <Thead>
          <Tr>
            <Th></Th>
            <Th>نام</Th>
            <Th>SKU</Th>
            <Th>شناسهٔ کالا</Th>
            <Th>گروه</Th>
            <Th>واحد پایه</Th>
            <Th>قیمت پایه</Th>
            <Th>وضعیت</Th>
          </Tr>
        </Thead>
        <Tbody>
          {products.map((p) => (
            <LinkRow key={p.sku} href={`/admin/products/${p.sku}`}>
              <Td><Thumb className="h-7 w-7" /></Td>
              <Td>{p.name}</Td>
              <Td className="font-mono">{p.sku}</Td>
              <Td>
                {p.taxCode ? (
                  <span className="font-mono text-[11px] text-ink3">{p.taxCode}</span>
                ) : (
                  // بدون شناسهٔ کالا/خدمت، صورتحساب الکترونیکی رد می‌شود.
                  <Chip tone="stop">ثبت نشده</Chip>
                )}
              </Td>
              <Td>{p.group}</Td>
              <Td>{p.unit}</Td>
              <Td numeric>{p.basePrice === null ? "—" : formatRial(p.basePrice)}</Td>
              <Td><Chip tone={p.tone}>{p.status}</Chip></Td>
            </LinkRow>
          ))}
        </Tbody>
      </TableWrap>
    </>
  );
}
