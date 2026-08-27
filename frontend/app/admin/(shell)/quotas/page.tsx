import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Tabs } from "@/components/ui/Tabs";
import { Field, Input, Select } from "@/components/ui/Field";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { ProgressBar, Split, HLine, FiltersBar, FilterPill } from "@/components/ui/Misc";
import { toPersianDigits } from "@/lib/format";
import { quotas } from "@/lib/mock-features";
import { adminDealers } from "@/lib/mock";

export const metadata: Metadata = { title: "سهمیه‌بندی" };

function ByProductTab() {
  return (
    <div className="flex flex-col gap-3.5">
      <FiltersBar>
        <FilterPill>دوره</FilterPill>
        <FilterPill>گروه کالا</FilterPill>
        <Chip tone="stop">فقط سهمیهٔ تمام‌شده</Chip>
      </FiltersBar>

      <TableWrap caption="سهمیهٔ کل هر کالا و میزان مصرف">
        <Thead>
          <Tr>
            <Th>کالا</Th>
            <Th>کد</Th>
            <Th>دوره</Th>
            <Th>سهمیهٔ کل</Th>
            <Th>مصرف‌شده</Th>
            <Th>باقی‌مانده</Th>
            <Th>نماینده</Th>
            <Th>مصرف</Th>
            <Th></Th>
          </Tr>
        </Thead>
        <Tbody>
          {quotas.map((q) => {
            const remaining = q.allocated - q.used;
            const percent = Math.round((q.used / q.allocated) * 100);
            return (
              <Tr key={q.sku}>
                <Td>{q.name}</Td>
                <Td className="font-mono">{q.sku}</Td>
                <Td>{q.period}</Td>
                <Td numeric>{toPersianDigits(q.allocated)}</Td>
                <Td numeric>{toPersianDigits(q.used)}</Td>
                <Td numeric>
                  <span className={remaining === 0 ? "text-stop" : undefined}>
                    {toPersianDigits(remaining)}
                  </span>
                </Td>
                <Td numeric>{toPersianDigits(q.dealers)}</Td>
                <Td className="w-32">
                  <ProgressBar percent={percent} label={`مصرف سهمیهٔ ${q.name}`} />
                </Td>
                <Td>
                  <Button size="sm">تخصیص</Button>
                </Td>
              </Tr>
            );
          })}
        </Tbody>
      </TableWrap>
    </div>
  );
}

function ByDealerTab() {
  return (
    <TableWrap caption="سهمیهٔ هر نماینده از کالای انتخاب‌شده">
      <Thead>
        <Tr>
          <Th>نماینده</Th>
          <Th>سطح</Th>
          <Th>سهمیه</Th>
          <Th>مصرف‌شده</Th>
          <Th>باقی‌مانده</Th>
          <Th>مصرف</Th>
          <Th></Th>
        </Tr>
      </Thead>
      <Tbody>
        {adminDealers.map((d, i) => {
          const allocated = [40, 90, 60, 30, 20][i] ?? 30;
          const used = [24, 88, 12, 30, 0][i] ?? 0;
          const remaining = allocated - used;
          return (
            <Tr key={d.id}>
              <Td>{d.name}</Td>
              <Td>{d.level}</Td>
              <Td>
                <Field label={`سهمیهٔ ${d.name}`} srLabel>
                  <Input defaultValue={allocated} className="w-20 text-center" />
                </Field>
              </Td>
              <Td numeric>{toPersianDigits(used)}</Td>
              <Td numeric>
                <span className={remaining === 0 ? "text-stop" : undefined}>
                  {toPersianDigits(remaining)}
                </span>
              </Td>
              <Td className="w-32">
                <ProgressBar
                  percent={Math.round((used / allocated) * 100)}
                  label={`مصرف سهمیهٔ ${d.name}`}
                />
              </Td>
              <Td>
                {remaining === 0 && <Chip tone="stop">تمام شد</Chip>}
              </Td>
            </Tr>
          );
        })}
      </Tbody>
    </TableWrap>
  );
}

export default function QuotasPage() {
  return (
    <>
      <PageHeader
        title="سهمیه‌بندی"
        subtitle="وقتی کالا کمیاب است، تخصیص از پیش تعیین‌شده جای «هرکه زودتر سفارش داد» را می‌گیرد"
        actions={
          <>
            <Button>کپی از دورهٔ قبل</Button>
            <Button variant="primary">دورهٔ جدید</Button>
          </>
        }
      />

      <Card muted>
        <CardTitle>قاعدهٔ تخصیص</CardTitle>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="دوره">
            <Select defaultValue="آبان ۱۴۰۴">
              <option>آبان ۱۴۰۴</option>
              <option>آذر ۱۴۰۴</option>
            </Select>
          </Field>
          <Field label="کالا">
            <Select defaultValue="نام کالا نمونه ۴">
              {quotas.map((q) => (
                <option key={q.sku}>{q.name}</option>
              ))}
            </Select>
          </Field>
          <Field label="مبنای تخصیص">
            <Select defaultValue="سهم از خرید سال گذشته">
              <option>سهم از خرید سال گذشته</option>
              <option>مساوی بین نمایندگان</option>
              <option>بر اساس سطح</option>
              <option>دستی</option>
            </Select>
          </Field>
          <Field label="رفتار پس از اتمام">
            <Select defaultValue="مسدود کردن سفارش">
              <option>مسدود کردن سفارش</option>
              <option>نیازمند تأیید کارشناس</option>
              <option>فقط هشدار</option>
            </Select>
          </Field>
        </div>
        <Split>
          <HLine />
          <Button size="sm">پیش‌نمایش تخصیص</Button>
          <Button size="sm" variant="primary">
            اعمال
          </Button>
        </Split>
        <span className="text-[11.5px] text-ink3">
          تغییر سهمیه روی سبدهای باز نماینده بلافاصله اثر می‌گذارد و در صورت کاهش،
          به نماینده اطلاع داده می‌شود.
        </span>
      </Card>

      <Tabs
        label="نمای سهمیه"
        tabs={[
          { label: "به تفکیک کالا", content: <ByProductTab /> },
          { label: "به تفکیک نماینده", content: <ByDealerTab /> },
        ]}
      />
    </>
  );
}
