import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Tabs } from "@/components/ui/Tabs";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { Timeline } from "@/components/ui/Timeline";
import { Split, HLine } from "@/components/ui/Misc";
import {
  warranties,
  warrantyStatusLabel,
  warrantyStatusTone,
  serviceRequests,
  serviceStatusLabel,
} from "@/lib/mock-features";

export const metadata: Metadata = { title: "گارانتی و تعمیرات" };

const MY_DEALER = "نمایندگی البرز";

function RegisterTab() {
  const mine = warranties.filter((w) => w.dealer === MY_DEALER);

  return (
    <div className="flex flex-col gap-3.5">
      <Card>
        <CardTitle>ثبت گارانتی برای مشتری نهایی</CardTitle>
        <p className="m-0 text-[12.5px] text-ink3">
          گارانتی از تاریخ فروش به مشتری نهایی شروع می‌شود، نه از تاریخ خرید شما.
          تا وقتی سریال ثبت نشود، ضمانت‌نامه فعال نیست.
        </p>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="شمارهٔ سریال" hint="روی بدنهٔ کالا یا جعبه">
            <Input placeholder="SN-…" dir="ltr" className="font-mono" />
          </Field>
          <Field label="تاریخ فروش">
            <Input placeholder="۳۰ آبان ۱۴۰۴" />
          </Field>
          <Field label="نام مشتری">
            <Input placeholder="نام و نام خانوادگی" />
          </Field>
          <Field label="موبایل مشتری">
            <Input placeholder="۰۹…" dir="ltr" />
          </Field>
        </div>
        <Split>
          <HLine />
          <Button>ثبت گروهی از اکسل</Button>
          <Button variant="primary">ثبت گارانتی</Button>
        </Split>
      </Card>

      <TableWrap caption="گارانتی‌های ثبت‌شدهٔ شما">
        <Thead>
          <Tr>
            <Th>سریال</Th>
            <Th>کالا</Th>
            <Th>مشتری</Th>
            <Th>تاریخ فروش</Th>
            <Th>انقضا</Th>
            <Th>وضعیت</Th>
            <Th></Th>
          </Tr>
        </Thead>
        <Tbody>
          {mine.map((w) => (
            <Tr key={w.serial}>
              <Td className="font-mono">{w.serial}</Td>
              <Td>{w.product}</Td>
              <Td>{w.endUser}</Td>
              <Td>{w.soldAt}</Td>
              <Td>{w.expiresAt}</Td>
              <Td>
                <Chip tone={warrantyStatusTone[w.status]}>
                  {warrantyStatusLabel[w.status]}
                </Chip>
              </Td>
              <Td>
                <Button size="sm">درخواست تعمیر</Button>
              </Td>
            </Tr>
          ))}
        </Tbody>
      </TableWrap>
    </div>
  );
}

function ServiceTab() {
  const mine = serviceRequests.filter((r) => r.dealer === MY_DEALER);

  return (
    <div className="flex flex-col gap-3.5">
      <Card>
        <CardTitle>درخواست تعمیر جدید</CardTitle>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <Field label="شمارهٔ سریال">
            <Input placeholder="SN-…" dir="ltr" className="font-mono" />
          </Field>
          <Field label="نوع ایراد">
            <Select defaultValue="">
              <option value="" disabled>
                انتخاب کنید
              </option>
              <option>ایراد عملکردی</option>
              <option>آسیب فیزیکی</option>
              <option>نقص قطعه</option>
            </Select>
          </Field>
          <Field label="تصویر یا ویدیو">
            <Input type="file" className="pt-1 text-[11px]" />
          </Field>
        </div>
        <Field label="شرح ایراد">
          <Textarea placeholder="در چه شرایطی اتفاق می‌افتد؟ از کی شروع شده؟" />
        </Field>
        <Split>
          <HLine />
          <Button variant="primary">ثبت درخواست</Button>
        </Split>
      </Card>

      <TableWrap caption="درخواست‌های تعمیر شما">
        <Thead>
          <Tr>
            <Th>شماره</Th>
            <Th>سریال</Th>
            <Th>کالا</Th>
            <Th>تاریخ</Th>
            <Th>ایراد</Th>
            <Th>گارانتی</Th>
            <Th>وضعیت</Th>
          </Tr>
        </Thead>
        <Tbody>
          {mine.map((r) => (
            <Tr key={r.id}>
              <Td className="font-mono">{r.id}</Td>
              <Td className="font-mono">{r.serial}</Td>
              <Td>{r.product}</Td>
              <Td>{r.openedAt}</Td>
              <Td>{r.issue}</Td>
              <Td>
                {r.underWarranty ? (
                  <Chip tone="ok">شامل</Chip>
                ) : (
                  <Chip tone="stop">خارج از گارانتی</Chip>
                )}
              </Td>
              <Td>
                <Chip tone={r.status === "done" ? "ok" : "warn"}>
                  {serviceStatusLabel[r.status]}
                </Chip>
              </Td>
            </Tr>
          ))}
        </Tbody>
      </TableWrap>

      <Card muted>
        <CardTitle right="SR-۲۱۱">پیگیری درخواست جاری</CardTitle>
        <Timeline
          steps={[
            { title: "ثبت درخواست", detail: "۲۰ آبان · ۱۰:۰۵", state: "done" },
            { title: "دریافت کالا در مرکز خدمات", detail: "۲۲ آبان", state: "done" },
            { title: "عیب‌یابی", detail: "۲۳ آبان · نقص برد اصلی", state: "done" },
            { title: "در حال تعمیر", detail: "قطعه سفارش داده شد", state: "now" },
            { title: "ارسال به نمایندگی" },
            { title: "تحویل به مشتری" },
          ]}
        />
      </Card>
    </div>
  );
}

export default function WarrantyPage() {
  return (
    <>
      <PageHeader
        title="گارانتی و تعمیرات"
        subtitle="ثبت سریال برای مشتری نهایی و پیگیری درخواست‌های تعمیر"
      />
      <Tabs
        label="بخش‌های گارانتی"
        tabs={[
          { label: "ثبت گارانتی", content: <RegisterTab /> },
          { label: "درخواست تعمیر", content: <ServiceTab /> },
        ]}
      />
    </>
  );
}
