import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { ProductForm } from "@/components/admin/ProductForm";

export const metadata: Metadata = { title: "کالای جدید" };

export default function NewProductPage() {
  return (
    <>
      <PageHeader
        title="کالای جدید"
        subtitle="کد کالا پس از ذخیره قابل تغییر نخواهد بود"
        actions={
          <>
            <Button href="/admin/products">انصراف</Button>
            <Button variant="primary">ذخیره</Button>
          </>
        }
      />
      <ProductForm />
    </>
  );
}
