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
import { syncRunErrors, syncRuns } from "@/lib/data/admin";

export const metadata: Metadata = { title: "همگام‌سازی" };

export default async function SyncPage() {
  const runs = await syncRuns();
  const failing = runs.filter((run) => run.failed > 0);

  // خطاها را فقط برای تازه‌ترین اجرای خطادار می‌آوریم؛ همان چیزی که
  // کارشناس همین حالا باید رفعش کند.
  const errors =
    failing[0]?.id === undefined || failing[0].id === null
      ? []
      : await syncRunErrors(failing[0].id);

  const readToday = runs.reduce((sum, run) => sum + run.imported, 0);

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
        <Stat
          label="وضعیت اتصال"
          value={failing.length === 0 ? "برقرار" : "با خطا"}
          detail={runs[0]?.source ?? "—"}
        />
        <Stat
          label="آخرین اجرا"
          value={runs[0]?.finished ?? "—"}
          detail={runs[0]?.status ?? "—"}
        />
        <Stat label="رکورد خوانده‌شده" value={toPersianDigits(readToday)} detail="ردیف" />
        <Stat
          label="خطای باز"
          value={toPersianDigits(errors.length)}
          detail="نیازمند بررسی"
        />
      </div>

      {failing.length > 0 && (
        <Card className="border-stop bg-stop-soft">
          <CardTitle>خطاهای همگام‌سازی</CardTitle>
          <Rows>
            {errors.map((e, i) => (
              <Row
                key={i}
                title={<span className="font-mono">{e.reference}</span>}
                subtitle={e.message}
                end={<span className="text-[11px] text-ink4">{e.at}</span>}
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
            <Th>پایان اجرا</Th>
            <Th>رکورد</Th>
            <Th>خطا</Th>
            <Th>وضعیت</Th>
          </Tr>
        </Thead>
        <Tbody>
          {runs.map((run, index) => (
            <Tr key={run.id ?? index}>
              <Td>{run.kind}</Td>
              <Td>{run.source}</Td>
              <Td>{run.finished}</Td>
              <Td numeric>{toPersianDigits(run.imported)}</Td>
              <Td numeric>{toPersianDigits(run.failed)}</Td>
              <Td>
                <Chip tone={run.tone}>{run.status}</Chip>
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
