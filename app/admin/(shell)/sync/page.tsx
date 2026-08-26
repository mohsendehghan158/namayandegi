import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Stat } from "@/components/ui/Stat";
import { Field, Select } from "@/components/ui/Field";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { Rows, Row } from "@/components/ui/Rows";
import { KV, Split, HLine } from "@/components/ui/Misc";
import { toPersianDigits } from "@/lib/format";
import { syncJobs, syncErrors } from "@/lib/mock-features";

export const metadata: Metadata = { title: "همگام‌سازی" };

export default function SyncPage() {
  const failing = syncJobs.filter((j) => j.errors > 0);

  return (
    <>
      <PageHeader
        title="همگام‌سازی با نرم‌افزار حسابداری"
        subtitle="کالا، موجودی، قیمت و مانده حساب از سپیدار خوانده می‌شوند"
        actions={
          <>
            <Button>تاریخچهٔ کامل</Button>
            <Button variant="primary">همگام‌سازی دستی</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Stat label="وضعیت اتصال" value="برقرار" detail="سپیدار · نسخهٔ ۱۰" />
        <Stat label="آخرین همگام‌سازی موفق" value="۸ دقیقه" detail="پیش" />
        <Stat
          label="رکورد امروز"
          value={toPersianDigits(6_100)}
          detail="خوانده‌شده"
        />
        <Stat
          label="خطای باز"
          value={toPersianDigits(syncErrors.length)}
          detail="نیازمند بررسی"
        />
      </div>

      {failing.length > 0 && (
        <Card className="border-stop bg-stop-soft">
          <CardTitle>خطاهای همگام‌سازی</CardTitle>
          <Rows>
            {syncErrors.map((e, i) => (
              <Row
                key={i}
                title={
                  <>
                    {e.entity} · <span className="font-mono">{e.record}</span>
                  </>
                }
                subtitle={e.message}
                end={
                  <>
                    <span className="text-[11px] text-ink4">{e.at}</span>
                    <Button size="sm">رفع و تلاش مجدد</Button>
                  </>
                }
              />
            ))}
          </Rows>
          <span className="text-[11.5px] text-ink3">
            تا وقتی این رکوردها اصلاح نشوند، دادهٔ متناظرشان در پورتال قدیمی
            می‌ماند — نه اینکه ناپدید شود. برای همین در کاتالوگ برچسب «آخرین
            بروزرسانی» دیده می‌شود.
          </span>
        </Card>
      )}

      <TableWrap caption="وضعیت آخرین اجرای هر بخش">
        <Thead>
          <Tr>
            <Th>بخش</Th>
            <Th>مبدأ</Th>
            <Th>آخرین اجرا</Th>
            <Th>مدت</Th>
            <Th>رکورد</Th>
            <Th>خطا</Th>
            <Th>وضعیت</Th>
            <Th></Th>
          </Tr>
        </Thead>
        <Tbody>
          {syncJobs.map((j) => (
            <Tr key={j.entity}>
              <Td>{j.entity}</Td>
              <Td>{j.source}</Td>
              <Td>{j.lastRun}</Td>
              <Td numeric>{j.duration}</Td>
              <Td numeric>{toPersianDigits(j.records)}</Td>
              <Td numeric>{toPersianDigits(j.errors)}</Td>
              <Td>
                <Chip tone={j.tone}>{j.status}</Chip>
              </Td>
              <Td>
                <Button size="sm">اجرای مجدد</Button>
              </Td>
            </Tr>
          ))}
        </Tbody>
      </TableWrap>

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
        <Card>
          <CardTitle>زمان‌بندی</CardTitle>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <Field label="موجودی">
              <Select defaultValue="هر ۱۰ دقیقه">
                <option>هر ۵ دقیقه</option>
                <option>هر ۱۰ دقیقه</option>
                <option>هر ساعت</option>
              </Select>
            </Field>
            <Field label="کالا و قیمت">
              <Select defaultValue="روزانه ۰۸:۴۰">
                <option>روزانه ۰۸:۴۰</option>
                <option>هر ۶ ساعت</option>
              </Select>
            </Field>
            <Field label="مانده حساب">
              <Select defaultValue="شبانه ۲۳:۰۰">
                <option>شبانه ۲۳:۰۰</option>
                <option>هر ساعت</option>
              </Select>
            </Field>
            <Field label="فاکتورها">
              <Select defaultValue="روزانه ۰۸:۴۵">
                <option>روزانه ۰۸:۴۵</option>
                <option>هر ۳ ساعت</option>
              </Select>
            </Field>
          </div>
          <Split>
            <HLine />
            <Button size="sm" variant="primary">
              ذخیره
            </Button>
          </Split>
        </Card>

        <Card muted>
          <CardTitle>مالکیت داده</CardTitle>
          <span className="text-[12.5px] text-ink2">
            فیلدهایی که مالک بیرونی دارند در این سامانه فقط‌خواندنی‌اند و با
            برچسب مبدأ نمایش داده می‌شوند.
          </span>
          <KV label="کالا و واحد" value="سپیدار" />
          <KV label="موجودی انبار" value="سپیدار" />
          <KV label="لیست قیمت پایه" value="سپیدار" />
          <KV label="قواعد تخفیف" value="این سامانه" />
          <KV label="سهمیه و پاداش" value="این سامانه" />
          <KV label="سفارش و پیش‌فاکتور" value="این سامانه" />
        </Card>
      </div>
    </>
  );
}
