import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Field, Select, Textarea } from "@/components/ui/Field";
import { Rows, Row } from "@/components/ui/Rows";
import { KV, Placeholder } from "@/components/ui/Misc";
import { formatRial } from "@/lib/format";

export const metadata: Metadata = { title: "بررسی و ثبت نهایی" };

export default function CheckoutPage() {
  return (
    <>
      <PageHeader
        title="بررسی و ثبت نهایی"
        subtitle="مرحلهٔ ۲ از ۲"
        actions={<Button href="/portal/cart">بازگشت به سبد</Button>}
      />

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[2fr_1fr]">
        <div className="flex flex-col gap-3.5">
          <Card>
            <CardTitle>آدرس تحویل</CardTitle>
            <Rows>
              <Row
                title="انبار مرکزی نمایندگی"
                subtitle="کرج، …"
                end={
                  <>
                    <Chip tone="filled">انتخاب‌شده</Chip>
                    <Button size="sm">تغییر</Button>
                  </>
                }
              />
              <Row
                title="فروشگاه شعبه ۲"
                subtitle="کرج، …"
                end={
                  <>
                    <Chip>آدرس دوم</Chip>
                    <Button size="sm">انتخاب</Button>
                  </>
                }
              />
            </Rows>
            <Button variant="dashed" size="sm">افزودن آدرس جدید</Button>
          </Card>

          <Card>
            <CardTitle>شرایط پرداخت</CardTitle>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              <Card muted className="gap-1.5 p-3">
                <Chip tone="filled">اعتباری ۳۰ روزه</Chip>
                <span className="text-[11.5px] text-ink3">پیش‌فرض قرارداد شما</span>
              </Card>
              <Card muted className="gap-1.5 p-3">
                <Chip>نقدی</Chip>
                <span className="text-[11.5px] text-ink3">۲٪ تخفیف نقدی</span>
              </Card>
              <Card muted className="gap-1.5 p-3">
                <Chip>چکی</Chip>
                <span className="text-[11.5px] text-ink3">نیازمند تأیید مالی</span>
              </Card>
            </div>
          </Card>

          <Card>
            <CardTitle>روش ارسال</CardTitle>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <Field label="باربری">
                <Select>
                  <option>باربری طرف قرارداد</option>
                </Select>
              </Field>
              <Field label="هزینهٔ تقریبی حمل">
                <div className="flex h-8 items-center rounded-md border border-line bg-sub px-2.5 text-[12.5px] text-ink2">
                  {formatRial(1_200_000)} ریال — پس‌کرایه
                </div>
              </Field>
            </div>
            <Field label="توضیح برای انبار (اختیاری)">
              <Textarea />
            </Field>
          </Card>
        </div>

        <div className="flex flex-col gap-3.5">
          <Card>
            <CardTitle>خلاصهٔ سفارش</CardTitle>
            <span className="text-[12.5px] text-ink3">۷ ردیف · ۹۴ عدد</span>
            <KV label="جمع کالا" value={formatRial(27_229_000)} />
            <KV label="مالیات" value={formatRial(2_459_000)} />
            <KV label="حمل" value={formatRial(1_200_000)} />
            <KV label="قابل پرداخت" value={formatRial(30_888_000)} total />
            <Placeholder height={38}>تیک تأیید شرایط فروش</Placeholder>
            <Button variant="primary" href="/portal/checkout/confirmation">
              ثبت سفارش
            </Button>
            <Button href="/portal/proforma">ذخیره به‌عنوان پیش‌فاکتور</Button>
            <span className="text-[11.5px] text-ink3">
              سفارش پس از ثبت وارد صف تأیید مالی می‌شود
            </span>
          </Card>
        </div>
      </div>
    </>
  );
}
