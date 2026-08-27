import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Input } from "@/components/ui/Field";
import { Placeholder, HLine, Split } from "@/components/ui/Misc";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { formatRial } from "@/lib/format";
import { productVariants, priceBreaks, products, findProduct } from "@/lib/mock";

// The mock data set is fixed, so anything outside it is a genuine 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((p) => ({ sku: p.sku }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ sku: string }>;
}): Promise<Metadata> {
  const { sku } = await params;
  const product = findProduct(sku);
  return { title: product ? product.name : "کالا یافت نشد" };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ sku: string }>;
}) {
  const { sku } = await params;
  const product = findProduct(sku);
  if (!product) notFound();

  return (
    <>
      <PageHeader
        title={product.name}
        subtitle={
          <>
            <span className="en">{product.sku}</span> · {product.brand} · گروه: {product.group}
          </>
        }
        actions={<Button href="/portal/catalog">بازگشت به کاتالوگ</Button>}
      />

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[1fr_2fr]">
        <Card>
          <Placeholder height={220}>گالری تصویر</Placeholder>
          <div className="flex gap-2.5">
            <Placeholder height={48} className="flex-1">۱</Placeholder>
            <Placeholder height={48} className="flex-1">۲</Placeholder>
            <Placeholder height={48} className="flex-1">۳</Placeholder>
          </div>
          <Button size="sm">
            دانلود دیتاشیت <span className="en">PDF</span>
          </Button>
        </Card>

        <div className="flex flex-col gap-3.5">
          <Card>
            <CardTitle>انتخاب تنوع و مقدار</CardTitle>
            <TableWrap>
              <Thead>
                <Tr>
                  <Th>تنوع</Th>
                  <Th>کد</Th>
                  <Th>موجودی</Th>
                  <Th>قیمت واحد</Th>
                  <Th>واحد</Th>
                  <Th>تعداد</Th>
                </Tr>
              </Thead>
              <Tbody>
                {productVariants.map((v) => (
                  <Tr key={v.code}>
                    <Td>{v.name}</Td>
                    <Td className="font-mono">{v.code}</Td>
                    <Td>
                      <Chip tone={v.stock}>
                        {v.stock === "ok" ? "موجود" : v.stock === "warn" ? "محدود" : "ناموجود"}
                      </Chip>
                    </Td>
                    <Td numeric>{v.price ? formatRial(v.price) : "—"}</Td>
                    <Td>{v.unit}</Td>
                    <Td>
                      {v.stock === "stop" ? (
                        "—"
                      ) : (
                        <Input defaultValue={0} className="w-20 text-center" />
                      )}
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </TableWrap>
            <Split>
              <span className="text-xs text-ink3">جمع انتخاب: ۰ ریال</span>
              <HLine />
              <Button variant="primary" href="/portal/cart">
                افزودن به سبد
              </Button>
            </Split>
          </Card>

          <Card>
            <CardTitle right="فاز ۲">پلکان قیمت</CardTitle>
            <TableWrap>
              <Thead>
                <Tr>
                  <Th>از</Th>
                  <Th>تا</Th>
                  <Th>قیمت واحد</Th>
                  <Th>صرفه‌جویی</Th>
                </Tr>
              </Thead>
              <Tbody>
                {priceBreaks.map((b) => (
                  <Tr key={b.from}>
                    <Td numeric>{b.from}</Td>
                    <Td numeric={!!b.to}>{b.to ?? "به بالا"}</Td>
                    <Td numeric>{formatRial(b.price)}</Td>
                    <Td>{b.savings ?? "—"}</Td>
                  </Tr>
                ))}
              </Tbody>
            </TableWrap>
          </Card>

          <Card>
            <CardTitle>مشخصات و اسناد</CardTitle>
            <Placeholder height={80}>جدول ویژگی‌های پویا — بسته به گروه کالا</Placeholder>
          </Card>
        </div>
      </div>
    </>
  );
}
