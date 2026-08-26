import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { TableWrap, Thead, Tbody, Tr, Th, Td, LinkRow } from "@/components/ui/Table";
import { Thumb } from "@/components/ui/Rows";
import { FiltersBar, FilterPill } from "@/components/ui/Misc";
import { formatRial } from "@/lib/format";
import { adminProducts } from "@/lib/mock";
import { productTaxIds } from "@/lib/mock-features";

export const metadata: Metadata = { title: "کالاها" };

export default function AdminProductsPage() {
  return (
    <>
      <PageHeader
        title="کالاها"
        subtitle="۱٬۲۴۸ کالا · ۳٬۱۰۲ تنوع"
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
            <Th>تنوع</Th>
            <Th>موجودی کل</Th>
            <Th>قیمت پایه</Th>
            <Th>وضعیت</Th>
          </Tr>
        </Thead>
        <Tbody>
          {adminProducts.map((p) => (
            <LinkRow key={p.sku} href={`/admin/products/${p.sku}`}>
              <Td><Thumb className="h-7 w-7" /></Td>
              <Td>{p.name}</Td>
              <Td className="font-mono">{p.sku}</Td>
              <Td>
                {productTaxIds[p.sku] ? (
                  <span className="font-mono text-[11px] text-ink3">
                    {productTaxIds[p.sku]}
                  </span>
                ) : (
                  <Chip tone="stop">ثبت نشده</Chip>
                )}
              </Td>
              <Td>{p.group}</Td>
              <Td>{p.unit}</Td>
              <Td numeric>{p.variants}</Td>
              <Td numeric>{p.stockTotal}</Td>
              <Td numeric>{formatRial(p.basePrice)}</Td>
              <Td><Chip tone={p.tone}>{p.status}</Chip></Td>
            </LinkRow>
          ))}
        </Tbody>
      </TableWrap>
    </>
  );
}
