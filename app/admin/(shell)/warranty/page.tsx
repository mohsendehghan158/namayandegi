import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Stat } from "@/components/ui/Stat";
import { Tabs } from "@/components/ui/Tabs";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { FiltersBar, FilterPill, Placeholder } from "@/components/ui/Misc";
import { toPersianDigits } from "@/lib/format";
import {
  warranties,
  warrantyStatusLabel,
  warrantyStatusTone,
  serviceRequests,
  serviceStatusLabel,
} from "@/lib/mock-features";

export const metadata: Metadata = { title: "گارانتی و سریال" };

function RegistryTab() {
  return (
    <div className="flex flex-col gap-3.5">
      <FiltersBar>
        <FilterPill>وضعیت</FilterPill>
        <FilterPill>کالا</FilterPill>
        <FilterPill>نماینده</FilterPill>
        <FilterPill>بازهٔ فروش</FilterPill>
      </FiltersBar>

      <TableWrap caption="سریال‌های ثبت‌شده و وضعیت گارانتی">
        <Thead>
          <Tr>
            <Th>سریال</Th>
            <Th>کالا</Th>
            <Th>نماینده</Th>
            <Th>مشتری نهایی</Th>
            <Th>تاریخ فروش</Th>
            <Th>انقضا</Th>
            <Th>وضعیت</Th>
            <Th></Th>
          </Tr>
        </Thead>
        <Tbody>
          {warranties.map((w) => (
            <Tr key={w.serial}>
              <Td className="font-mono">{w.serial}</Td>
              <Td>{w.product}</Td>
              <Td>{w.dealer}</Td>
              <Td>{w.endUser}</Td>
              <Td>{w.soldAt}</Td>
              <Td>{w.expiresAt}</Td>
              <Td>
                <Chip tone={warrantyStatusTone[w.status]}>
                  {warrantyStatusLabel[w.status]}
                </Chip>
              </Td>
              <Td>
                <Button size="sm">جزئیات</Button>
              </Td>
            </Tr>
          ))}
        </Tbody>
      </TableWrap>
    </div>
  );
}

function ServiceTab() {
  return (
    <div className="flex flex-col gap-3.5">
      <TableWrap caption="درخواست‌های تعمیر">
        <Thead>
          <Tr>
            <Th>شماره</Th>
            <Th>سریال</Th>
            <Th>کالا</Th>
            <Th>نماینده</Th>
            <Th>تاریخ</Th>
            <Th>ایراد</Th>
            <Th>گارانتی</Th>
            <Th>وضعیت</Th>
            <Th>اقدام</Th>
          </Tr>
        </Thead>
        <Tbody>
          {serviceRequests.map((r) => (
            <Tr key={r.id}>
              <Td className="font-mono">{r.id}</Td>
              <Td className="font-mono">{r.serial}</Td>
              <Td>{r.product}</Td>
              <Td>{r.dealer}</Td>
              <Td>{r.openedAt}</Td>
              <Td>{r.issue}</Td>
              <Td>
                {r.underWarranty ? (
                  <Chip tone="ok">شامل</Chip>
                ) : (
                  <Chip tone="stop">خارج</Chip>
                )}
              </Td>
              <Td>
                <Chip tone={r.status === "done" ? "ok" : "warn"}>
                  {serviceStatusLabel[r.status]}
                </Chip>
              </Td>
              <Td>
                {r.status !== "done" && (
                  <Button size="sm" variant="primary">
                    مرحلهٔ بعد
                  </Button>
                )}
              </Td>
            </Tr>
          ))}
        </Tbody>
      </TableWrap>

      <Card muted>
        <CardTitle>تحلیل خرابی</CardTitle>
        <Placeholder height={110}>
          نرخ خرابی به تفکیک کالا و دستهٔ تولید — برای تشخیص ایراد سیستماتیک پیش
          از آنکه به مرجوعی انبوه تبدیل شود
        </Placeholder>
      </Card>
    </div>
  );
}

export default function AdminWarrantyPage() {
  const expiring = warranties.filter((w) => w.status === "expiring").length;
  const openService = serviceRequests.filter((r) => r.status !== "done").length;

  return (
    <>
      <PageHeader
        title="گارانتی و سریال"
        subtitle="ردیابی سریال از انبار تا مشتری نهایی"
        actions={
          <>
            <Button>ورود سریال از اکسل</Button>
            <Button variant="primary">تعریف دورهٔ گارانتی</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Stat
          label="سریال فعال"
          value={toPersianDigits(warranties.filter((w) => w.status === "active").length)}
          detail="در دورهٔ گارانتی"
        />
        <Stat
          label="نزدیک انقضا"
          value={toPersianDigits(expiring)}
          detail="کمتر از ۳۰ روز"
        />
        <Stat
          label="درخواست باز"
          value={toPersianDigits(openService)}
          detail="در جریان تعمیر"
        />
        <Stat label="میانگین زمان تعمیر" value="۶٫۴" detail="روز" />
      </div>

      <Tabs
        label="بخش‌های گارانتی"
        tabs={[
          { label: "سریال‌ها", content: <RegistryTab /> },
          { label: "درخواست‌های تعمیر", content: <ServiceTab /> },
        ]}
      />
    </>
  );
}
