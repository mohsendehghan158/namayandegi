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
import { formatRial, toPersianDigits } from "@/lib/format";
import {
  taxInvoices,
  taxInvoiceStatusLabel,
  taxInvoiceStatusTone,
  taxPatternLabel,
  taxSettings,
} from "@/lib/mock-features";

export const metadata: Metadata = { title: "سامانه مودیان" };

function InvoiceTable() {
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
            <Th>شماره</Th>
            <Th>سفارش</Th>
            <Th>نماینده</Th>
            <Th>الگو</Th>
            <Th>مبلغ</Th>
            <Th>تاریخ صدور</Th>
            <Th>شناسهٔ یکتا</Th>
            <Th>وضعیت</Th>
            <Th>اقدام</Th>
          </Tr>
        </Thead>
        <Tbody>
          {taxInvoices.map((t) => (
            <Tr key={t.slug}>
              <Td className="font-mono">{t.id}</Td>
              <Td className="font-mono">{t.orderSlug}</Td>
              <Td>{t.dealer}</Td>
              <Td>{taxPatternLabel[t.pattern]}</Td>
              <Td numeric>{formatRial(t.amount)}</Td>
              <Td>{t.issuedAt}</Td>
              <Td className="font-mono text-[10.5px]">{t.taxUid}</Td>
              <Td>
                <Chip tone={taxInvoiceStatusTone[t.status]}>
                  {taxInvoiceStatusLabel[t.status]}
                </Chip>
              </Td>
              <Td>
                {t.status === "rejected" && <Button size="sm">اصلاح و ارسال مجدد</Button>}
                {t.status === "draft" && (
                  <Button size="sm" variant="primary">
                    صدور
                  </Button>
                )}
                {t.status === "queued" && <Button size="sm">ارسال فوری</Button>}
                {t.status === "sent" && <Button size="sm">مشاهده</Button>}
              </Td>
            </Tr>
          ))}
        </Tbody>
      </TableWrap>

      <Card className="border-stop bg-stop-soft">
        <CardTitle>خطاهای نیازمند اصلاح</CardTitle>
        <Rows>
          {taxInvoices
            .filter((t) => t.error)
            .map((t) => (
              <Row
                key={t.slug}
                title={
                  <>
                    صورتحساب <span className="font-mono">{t.id}</span> · {t.dealer}
                  </>
                }
                subtitle={t.error!}
                end={
                  <>
                    <Chip tone="stop">رد شده</Chip>
                    <Button size="sm">رفتن به کالا</Button>
                    <Button size="sm" variant="primary">
                      اصلاح
                    </Button>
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

export default function TaxInvoicesPage() {
  const byStatus = (s: string) => taxInvoices.filter((t) => t.status === s).length;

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
          value={toPersianDigits(byStatus("sent"))}
          detail="این ماه"
        />
        <Stat
          label="در صف ارسال"
          value={toPersianDigits(byStatus("queued"))}
          detail="ارسال خودکار هر ۱۵ دقیقه"
        />
        <Stat
          label="رد شده"
          value={toPersianDigits(byStatus("rejected"))}
          detail="نیازمند اصلاح"
        />
        <Stat
          label="صادر نشده"
          value={toPersianDigits(byStatus("draft"))}
          detail="سفارش تحویل‌شده بدون صورتحساب"
        />
      </div>

      <Tabs
        label="بخش‌های سامانه مودیان"
        tabs={[
          { label: "صورتحساب‌ها", content: <InvoiceTable /> },
          { label: "تنظیمات و اتصال", content: <SettingsTab /> },
        ]}
      />
    </>
  );
}
