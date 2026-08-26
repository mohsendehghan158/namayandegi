import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Placeholder, FiltersBar, FilterPill } from "@/components/ui/Misc";

export const metadata: Metadata = { title: "کتابخانهٔ دانلود" };

const files = [
  { type: "PDF", title: "کاتالوگ عمومی ۱۴۰۴", meta: "۱۴ مگابایت", action: "دانلود" },
  { type: "ZIP", title: "تصاویر محصول — کیفیت چاپ", meta: "۲۲۰ مگابایت", action: "دانلود" },
  { type: "XLSX", title: "لیست قیمت رسمی", meta: "معتبر تا ۳۰ آذر", action: "دانلود" },
  { type: "MP4", title: "ویدیوی معرفی محصول جدید", meta: "۳ دقیقه", action: "پخش" },
];

export default function LibraryPage() {
  return (
    <>
      <PageHeader title="کتابخانهٔ دانلود" subtitle="کاتالوگ، تصاویر محصول، فایل‌های تبلیغاتی" />
      <FiltersBar>
        <FilterPill>نوع فایل</FilterPill>
        <FilterPill>گروه کالا</FilterPill>
        <FilterPill>تاریخ</FilterPill>
      </FiltersBar>
      <div className="grid grid-cols-2 gap-3.5 md:grid-cols-4">
        {files.map((f) => (
          <Card key={f.title} className="gap-2">
            <Placeholder height={90}>{f.type}</Placeholder>
            <b className="text-[12.5px]">{f.title}</b>
            <span className="text-[11px] text-ink3">{f.meta}</span>
            <Button size="sm">{f.action}</Button>
          </Card>
        ))}
      </div>
    </>
  );
}
