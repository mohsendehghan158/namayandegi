import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Tabs } from "@/components/ui/Tabs";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { Split, HLine } from "@/components/ui/Misc";
import { PriceSimulator } from "@/components/admin/PriceSimulator";
import { priceLists, discountRules } from "@/lib/mock";
import { adminProducts, dealers } from "@/lib/data/admin";

export const metadata: Metadata = { title: "قیمت و تخفیف" };

function PriceListsTab() {
  return (
    <TableWrap>
      <Thead>
        <Tr>
          <Th>نام</Th>
          <Th>تخصیص</Th>
          <Th>ارز</Th>
          <Th>از تاریخ</Th>
          <Th>تا تاریخ</Th>
          <Th>اقلام</Th>
          <Th>وضعیت</Th>
          <Th></Th>
        </Tr>
      </Thead>
      <Tbody>
        {priceLists.map((p) => (
          <Tr key={p.name}>
            <Td>{p.name}</Td>
            <Td>{p.scope}</Td>
            <Td>{p.currency}</Td>
            <Td>{p.from}</Td>
            <Td>{p.to}</Td>
            <Td numeric>{p.items}</Td>
            <Td><Chip tone={p.tone}>{p.status}</Chip></Td>
            <Td><Button size="sm">ویرایش</Button></Td>
          </Tr>
        ))}
      </Tbody>
    </TableWrap>
  );
}

export default async function PricingPage() {
  // شبیه‌ساز با شناسهٔ عددی کار می‌کند، پس فهرست انتخاب از خود API می‌آید.
  const [dealerRows, productRows] = await Promise.all([dealers(), adminProducts()]);

  return (
    <>
      <PageHeader
        title="قیمت و تخفیف"
        actions={
          <>
            <Button>شبیه‌ساز قیمت</Button>
            <Button variant="primary">لیست قیمت جدید</Button>
          </>
        }
      />

      <Tabs
        tabs={[
          { label: "لیست‌های قیمت", content: <PriceListsTab /> },
          { label: "قواعد تخفیف", content: <PriceListsTab /> },
          { label: "کمپین‌ها", content: <Card>کمپین‌های زمان‌دار تخفیف</Card> },
          { label: "تخفیف‌های اختصاصی", content: <Card>تخفیف اختصاصی هر نماینده</Card> },
        ]}
      />

      <Card>
        <CardTitle>قواعد تخفیف — ترتیب اعمال</CardTitle>
        <TableWrap>
          <Thead>
            <Tr>
              <Th>اولویت</Th>
              <Th>نام قاعده</Th>
              <Th>نوع</Th>
              <Th>شرط</Th>
              <Th>مقدار</Th>
              <Th>انحصاری</Th>
              <Th>بازه</Th>
              <Th>وضعیت</Th>
            </Tr>
          </Thead>
          <Tbody>
            {discountRules.map((r) => (
              <Tr key={r.priority}>
                <Td numeric>{r.priority}</Td>
                <Td>{r.name}</Td>
                <Td>{r.type}</Td>
                <Td>{r.condition}</Td>
                <Td>{r.value}</Td>
                <Td>{r.exclusive ? "بله" : "خیر"}</Td>
                <Td>{r.range}</Td>
                <Td><Chip tone="ok">{r.status}</Chip></Td>
              </Tr>
            ))}
          </Tbody>
        </TableWrap>
        <Split>
          <Button size="sm">افزودن قاعده</Button>
          <HLine />
          <span className="text-[11.5px] text-ink3">ترتیب با کشیدن و رها کردن تغییر می‌کند</span>
        </Split>
      </Card>

      <Card muted>
        <CardTitle>شبیه‌ساز</CardTitle>
        <PriceSimulator
          dealers={dealerRows
            .filter((dealer) => dealer.numericId !== null)
            .map((dealer) => ({ id: dealer.numericId as number, label: dealer.name }))}
          products={productRows
            .filter((product) => product.id !== null)
            .map((product) => ({
              id: product.id as number,
              label: `${product.name} — ${product.sku}`,
            }))}
        />
      </Card>
    </>
  );
}
