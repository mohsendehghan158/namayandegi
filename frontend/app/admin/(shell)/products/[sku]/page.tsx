import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { ProductForm } from "@/components/admin/ProductForm";
import { adminProducts, findAdminProduct } from "@/lib/mock";

// The mock data set is fixed, so anything outside it is a genuine 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return adminProducts.map((p) => ({ sku: p.sku }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ sku: string }>;
}): Promise<Metadata> {
  const { sku } = await params;
  const product = findAdminProduct(sku);
  return { title: product ? `ویرایش ${product.name}` : "کالا یافت نشد" };
}

export default async function ProductEditPage({
  params,
}: {
  params: Promise<{ sku: string }>;
}) {
  const { sku } = await params;
  const product = findAdminProduct(sku);
  if (!product) notFound();

  return (
    <>
      <PageHeader
        title="ویرایش کالا"
        subtitle={<span className="font-mono">{product.sku}</span>}
        actions={
          <>
            <Button href="/admin/products">انصراف</Button>
            <Button variant="primary">ذخیره</Button>
          </>
        }
      />
      <ProductForm product={product} />
    </>
  );
}
