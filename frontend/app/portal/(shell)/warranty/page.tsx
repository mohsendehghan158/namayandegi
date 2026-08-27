import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Tabs } from "@/components/ui/Tabs";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { Timeline } from "@/components/ui/Timeline";
import { EmptyState } from "@/components/ui/Misc";
import {
  RegisterWarrantyForm,
  RepairRequestForm,
} from "@/components/portal/WarrantyForms";
import { serviceRequests, serviceStatusLabel } from "@/lib/mock-features";
import { warranties, type WarrantyRow } from "@/lib/data/portal";

export const metadata: Metadata = { title: "گارانتی و تعمیرات" };

const MY_DEALER = "نمایندگی البرز";

function RegisterTab({ mine }: { mine: WarrantyRow[] }) {
  return (
    <div className="flex flex-col gap-3.5">
      <Card>
        <CardTitle>ثبت گارانتی برای مشتری نهایی</CardTitle>
        <p className="m-0 text-[12.5px] text-ink3">
          گارانتی از تاریخ فروش به مشتری نهایی شروع می‌شود، نه از تاریخ خرید شما.
          تا وقتی سریال ثبت نشود، ضمانت‌نامه فعال نیست.
        </p>
        <RegisterWarrantyForm />
      </Card>

      {mine.length === 0 ? (
        <EmptyState>هنوز گارانتی‌ای ثبت نکرده‌اید.</EmptyState>
      ) : (
        <TableWrap caption="گارانتی‌های ثبت‌شدهٔ شما">
          <Thead>
            <Tr>
              <Th>سریال</Th>
              <Th>مشتری</Th>
              <Th>تاریخ ثبت</Th>
              <Th>انقضا</Th>
              <Th>وضعیت</Th>
            </Tr>
          </Thead>
          <Tbody>
            {mine.map((w) => (
              <Tr key={w.serial}>
                <Td className="font-mono">{w.serial}</Td>
                <Td>{w.customer}</Td>
                <Td>{w.registered}</Td>
                <Td>{w.expires}</Td>
                <Td>
                  <Chip tone={w.active ? "ok" : "stop"}>
                    {w.active ? "فعال" : "منقضی"}
                  </Chip>
                </Td>
              </Tr>
            ))}
          </Tbody>
        </TableWrap>
      )}
    </div>
  );
}

function ServiceTab() {
  const mine = serviceRequests.filter((r) => r.dealer === MY_DEALER);

  return (
    <div className="flex flex-col gap-3.5">
      <Card>
        <CardTitle>درخواست تعمیر جدید</CardTitle>
        <RepairRequestForm />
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

export default async function WarrantyPage() {
  const mine = await warranties();

  return (
    <>
      <PageHeader
        title="گارانتی و تعمیرات"
        subtitle="ثبت سریال برای مشتری نهایی و پیگیری درخواست‌های تعمیر"
      />
      <Tabs
        label="بخش‌های گارانتی"
        tabs={[
          { label: "ثبت گارانتی", content: <RegisterTab mine={mine} /> },
          { label: "درخواست تعمیر", content: <ServiceTab /> },
        ]}
      />
    </>
  );
}
