import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Field, Input } from "@/components/ui/Field";
import { Placeholder, FiltersBar, FilterPill, Pager } from "@/components/ui/Misc";
import { formatRial, toPersianDigits } from "@/lib/format";
import { catalogCards } from "@/lib/data/portal";
import { requireDealer } from "@/lib/auth";
import { QuotaLine } from "@/components/portal/QuotaLine";

export const metadata: Metadata = { title: "کاتالوگ کالا" };

const tierLabel: Record<string, string> = {
  bronze: "برنزی",
  silver: "نقره‌ای",
  gold: "طلایی",
  platinum: "پلاتین",
};

export default async function CatalogPage() {
  const user = await requireDealer();
  const { items: products, total, page, lastPage } = await catalogCards();
  const tier = tierLabel[user.dealer?.tier ?? ""] ?? user.dealer?.tier;

  return (
    <>
      <PageHeader
        title="کاتالوگ کالا"
        subtitle={`${toPersianDigits(total)} کالا${tier ? ` · قیمت‌ها مخصوص سطح «${tier}» شماست` : ""}`}
        actions={
          <>
            <Button href="/portal/quick-order">ورود سریع</Button>
            <Button>دانلود لیست قیمت</Button>
          </>
        }
      />

      <FiltersBar>
        <FilterPill>گروه کالا</FilterPill>
        <FilterPill>برند</FilterPill>
        <FilterPill>وضعیت موجودی</FilterPill>
        <FilterPill>ویژگی‌ها</FilterPill>
        <Chip>فقط موجود</Chip>
        <Chip>خریدهای قبلی من</Chip>
        <span className="ms-auto">
          <FilterPill>مرتب‌سازی: پرفروش‌ترین</FilterPill>
        </span>
      </FiltersBar>

      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 lg:grid-cols-4">
        {products.map((p) => (
          <Card key={p.sku} className="gap-2">
            {p.variants > 1 ? (
              <Link href={`/portal/catalog/${p.sku}`}>
                <Placeholder height={110}>تصویر کالا</Placeholder>
              </Link>
            ) : (
              <Placeholder height={110}>تصویر کالا</Placeholder>
            )}
            {p.variants > 1 ? (
              <Link href={`/portal/catalog/${p.sku}`} className="text-[13px] font-semibold text-ink hover:text-accent">
                {p.name} ›
              </Link>
            ) : (
              <b className="text-[13px] font-semibold text-ink">{p.name}</b>
            )}
            <span className="font-mono text-[11px] text-ink3">{p.sku}</span>
            <div className="flex items-center gap-2">
              {p.stock && p.stockLabel && <Chip tone={p.stock}>{p.stockLabel}</Chip>}
              <Chip>{p.variants > 1 ? `${p.variants} تنوع` : p.unit}</Chip>
            </div>
            <div className="flex items-center justify-between text-[12.5px]">
              <span className="text-ink3">قیمت شما</span>
              <b className="num font-medium text-ink">{formatRial(p.price)}</b>
            </div>
            <QuotaLine sku={p.sku} remaining={p.quotaRemaining} />
            {p.variants > 1 ? (
              <Button size="sm" href={`/portal/catalog/${p.sku}`} className="w-full">
                مشاهدهٔ تنوع‌ها
              </Button>
            ) : p.stock === "stop" ? (
              <Button variant="dashed" size="sm" className="w-full">
                اطلاع‌رسانی موجود شدن
              </Button>
            ) : (
              <div className="flex gap-2">
                <Field label={`تعداد ${p.name}`} srLabel className="flex-1">
                  <Input
                    type="number"
                    min={1}
                    defaultValue={1}
                    className="text-center"
                  />
                </Field>
                <Button variant="primary" size="sm">
                  افزودن
                </Button>
              </div>
            )}
          </Card>
        ))}
      </div>

      <Pager
        page={page}
        totalPages={lastPage}
        summary={`${toPersianDigits(products.length)} از ${toPersianDigits(total)}`}
      />
    </>
  );
}
