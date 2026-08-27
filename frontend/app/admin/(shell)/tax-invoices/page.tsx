import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Stat } from "@/components/ui/Stat";
import { Tabs } from "@/components/ui/Tabs";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { Rows, Row } from "@/components/ui/Rows";
import { KV, Split, FiltersBar, FilterPill } from "@/components/ui/Misc";
import { toPersianDigits } from "@/lib/format";
import { RetryTaxInvoice } from "@/components/admin/RetryTaxInvoice";
import { taxSettings } from "@/lib/mock-features";
import { taxQueue, type TaxRow } from "@/lib/data/admin";

export const metadata: Metadata = { title: "سامانه مودیان" };

function InvoiceTable({ rows }: { rows: TaxRow[] }) {
  const failed = rows.filter((row) => row.lastError !== null);

  return (
    <div className="flex flex-col gap-3.5">
      <FiltersBar>
        <FilterPill>وضعیت</FilterPill>
        <FilterPill>الگو</FilterPill>
        <FilterPill>نماینده</FilterPill>
        <FilterPill>بازهٔ تاریخ</FilterPill>
        <Chip tone="stop">فقط رد شده‌ها</Chip>
      </FiltersBar>

      <TableWrap caption="صورتحساب‌های الکترونیکی و وضعیت ارسال به کارپوشه">
        <Thead>
          <Tr>
            <Th>فاکتور</Th>
            <Th>شناسهٔ یکتا</Th>
            <Th>تلاش</Th>
            <Th>آخرین ارسال</Th>
            <Th>وضعیت</Th>
            <Th>اقدام</Th>
          </Tr>
        </Thead>
        <Tbody>
          {rows.map((t) => (
            <Tr key={t.slug}>
              <Td className="font-mono">{t.slug}</Td>
              <Td className="font-mono text-[10.5px]">{t.uid}</Td>
              <Td numeric>{toPersianDigits(t.attempts)}</Td>
              <Td>{t.submitted}</Td>
              <Td>
                <Chip tone={t.tone}>{t.statusLabel}</Chip>
              </Td>
              <Td>
                {t.lastError !== null && <RetryTaxInvoice invoiceId={t.invoiceId} />}
              </Td>
            </Tr>
          ))}
        </Tbody>
      </TableWrap>

      <Card className="border-stop bg-stop-soft">
        <CardTitle>خطاهای نیازمند اصلاح</CardTitle>
        <Rows>
          {failed.map((t) => (
            <Row
              key={t.slug}
              title={
                <>
                  صورتحساب فاکتور <span className="font-mono">{t.slug}</span>
                </>
              }
              subtitle={t.lastError ?? ""}
              end={
                <>
                  <Chip tone={t.tone}>{t.statusLabel}</Chip>
                  <RetryTaxInvoice invoiceId={t.invoiceId} />
                </>
              }
            />
          ))}
        </Rows>
        <span className="text-[11.5px] text-ink3">
          صورتحساب رد شده تا زمان اصلاح، اعتبار مالیاتی ندارد. مهلت اصلاح از تاریخ
          صدور محاسبه می‌شود، نه از تاریخ رد شدن.
        </span>
      </Card>
    </div>
  );
}

function SettingsTab() {
  return (
    <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
      <Card>
        <CardTitle>اتصال به کارپوشه</CardTitle>
        <KV label="شناسهٔ یکتای حافظهٔ مالیاتی" value={taxSettings.memoryUid} />
        <KV label="کد اقتصادی" value={taxSettings.economicCode} />
        <KV label="انقضای گواهی امضا" value={taxSettings.certificateExpires} />
        <KV label="آخرین همگام‌سازی" value={taxSettings.lastSync} />
        <Split>
          <Button size="sm">آزمون اتصال</Button>
          <Button size="sm">بارگذاری گواهی جدید</Button>
        </Split>
      </Card>

      <Card muted>
        <CardTitle>قواعد صدور</CardTitle>
        <Rows>
          <Row
            title="صدور خودکار پس از تحویل"
            subtitle="صورتحساب فروش بلافاصله پس از ثبت تحویل صادر می‌شود"
            end={<Chip tone="ok">فعال</Chip>}
          />
          <Row
            title="صدور خودکار برگشت از فروش"
            subtitle="پس از تأیید مرجوعی، صورتحساب برگشتی صادر می‌شود"
            end={<Chip tone="ok">فعال</Chip>}
          />
          <Row
            title="تلاش مجدد در صورت خطای شبکه"
            subtitle="۵ بار با فاصلهٔ فزاینده، سپس اعلان به واحد مالی"
            end={<Chip tone="ok">فعال</Chip>}
          />
          <Row
            title="جلوگیری از صدور بدون شناسهٔ کالا"
            subtitle="اگر ردیفی شناسهٔ ۱۳ رقمی نداشته باشد، صدور متوقف می‌شود"
            end={<Chip tone="ok">فعال</Chip>}
          />
        </Rows>
      </Card>
    </div>
  );
}

export default async function TaxInvoicesPage() {
  const rows = await taxQueue();
  const byStatus = (status: string) =>
    rows.filter((row) => row.status === status).length;

  return (
    <>
      <PageHeader
        title="سامانه مودیان"
        subtitle="صدور و ارسال صورتحساب الکترونیکی به کارپوشهٔ سازمان امور مالیاتی"
        actions={
          <>
            <Button>خروجی استاندارد</Button>
            <Button variant="primary">ارسال صف</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Stat
          label="پذیرفته‌شده"
          value={toPersianDigits(byStatus("accepted") + byStatus("sent"))}
          detail="در کارپوشه"
        />
        <Stat
          label="در صف ارسال"
          value={toPersianDigits(byStatus("pending") + byStatus("queued"))}
          detail="صف با backoff نمایی تخلیه می‌شود"
        />
        <Stat
          label="رد شده"
          value={toPersianDigits(byStatus("rejected"))}
          detail="نیازمند اصلاح"
        />
        <Stat
          label="خطای ارسال"
          value={toPersianDigits(byStatus("failed"))}
          detail="نیازمند تلاش مجدد"
        />
      </div>

      <Tabs
        label="بخش‌های سامانه مودیان"
        tabs={[
          { label: "صورتحساب‌ها", content: <InvoiceTable rows={rows} /> },
          { label: "تنظیمات و اتصال", content: <SettingsTab /> },
        ]}
      />
    </>
  );
}
