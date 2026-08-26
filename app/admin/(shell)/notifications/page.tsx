import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardTitle } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Stat } from "@/components/ui/Stat";
import { Tabs } from "@/components/ui/Tabs";
import { Field, Select, Textarea } from "@/components/ui/Field";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { Rows, Row } from "@/components/ui/Rows";
import { Split, HLine, KV } from "@/components/ui/Misc";
import { notificationEvents, notificationLog } from "@/lib/mock-features";

export const metadata: Metadata = { title: "اعلان‌ها" };

function Tick({ on }: { on: boolean }) {
  return on ? (
    <span className="text-ok" aria-label="فعال">
      ✓
    </span>
  ) : (
    <span className="text-ink4" aria-label="غیرفعال">
      —
    </span>
  );
}

function EventsTab() {
  return (
    <div className="flex flex-col gap-3.5">
      <TableWrap caption="رویدادها و کانال‌های اعلان">
        <Thead>
          <Tr>
            <Th>رویداد</Th>
            <Th>مخاطب</Th>
            <Th>پیامک</Th>
            <Th>ایمیل</Th>
            <Th>اعلان درون‌برنامه</Th>
            <Th></Th>
          </Tr>
        </Thead>
        <Tbody>
          {notificationEvents.map((e) => (
            <Tr key={e.key}>
              <Td>{e.label}</Td>
              <Td className="text-ink3">{e.audience}</Td>
              <Td>
                <Tick on={e.sms} />
              </Td>
              <Td>
                <Tick on={e.email} />
              </Td>
              <Td>
                <Tick on={e.push} />
              </Td>
              <Td>
                <Button size="sm">ویرایش قالب</Button>
              </Td>
            </Tr>
          ))}
        </Tbody>
      </TableWrap>
      <span className="text-[11.5px] text-ink3">
        نماینده می‌تواند کانال‌ها را برای خودش خاموش کند — به‌جز اعلان‌های
        اجباری مثل بلاک اعتباری و بخشنامهٔ نیازمند تأیید مطالعه.
      </span>
    </div>
  );
}

function TemplateTab() {
  return (
    <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[2fr_1fr]">
      <Card>
        <CardTitle right="یادآوری سررسید">ویرایش قالب</CardTitle>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <Field label="کانال">
            <Select defaultValue="پیامک">
              <option>پیامک</option>
              <option>ایمیل</option>
              <option>اعلان درون‌برنامه</option>
            </Select>
          </Field>
          <Field label="زمان ارسال">
            <Select defaultValue="۳ روز قبل از سررسید">
              <option>۳ روز قبل از سررسید</option>
              <option>روز سررسید</option>
              <option>۷ روز پس از سررسید</option>
            </Select>
          </Field>
        </div>
        <Field
          label="متن پیام"
          hint="متغیرها: {نماینده} {مبلغ} {شماره‌فاکتور} {تاریخ‌سررسید}"
        >
          <Textarea
            defaultValue={
              "{نماینده} عزیز، فاکتور {شماره‌فاکتور} به مبلغ {مبلغ} ریال در تاریخ {تاریخ‌سررسید} سررسید می‌شود."
            }
          />
        </Field>
        <Split>
          <Button size="sm">ارسال آزمایشی</Button>
          <HLine />
          <Button size="sm" variant="primary">
            ذخیرهٔ قالب
          </Button>
        </Split>
      </Card>

      <Card muted>
        <CardTitle>پیش‌نمایش</CardTitle>
        <div className="rounded-lg border border-line bg-frame p-3 text-[12.5px] leading-relaxed text-ink2">
          نمایندگی البرز عزیز، فاکتور INV-۹۸۷۰ به مبلغ ۱۲٬۰۰۰٬۰۰۰ ریال در تاریخ
          ۱۹ آبان سررسید می‌شود.
        </div>
        <KV label="طول پیام" value="۹۸ کاراکتر" />
        <KV label="تعداد پیامک" value="۱" />
        <KV label="گیرندگان این قالب" value="۱۷ نماینده" />
      </Card>
    </div>
  );
}

function LogTab() {
  return (
    <TableWrap caption="تاریخچهٔ ارسال اعلان‌ها">
      <Thead>
        <Tr>
          <Th>زمان</Th>
          <Th>رویداد</Th>
          <Th>کانال</Th>
          <Th>گیرنده</Th>
          <Th>وضعیت</Th>
          <Th></Th>
        </Tr>
      </Thead>
      <Tbody>
        {notificationLog.map((l, i) => (
          <Tr key={i}>
            <Td className="font-mono text-[11px]">{l.at}</Td>
            <Td>{l.event}</Td>
            <Td>{l.channel}</Td>
            <Td>{l.to}</Td>
            <Td>
              <Chip tone={l.tone}>{l.status}</Chip>
            </Td>
            <Td>{l.tone === "warn" && <Button size="sm">ارسال مجدد</Button>}</Td>
          </Tr>
        ))}
      </Tbody>
    </TableWrap>
  );
}

export default function NotificationsPage() {
  return (
    <>
      <PageHeader
        title="اعلان‌ها"
        subtitle="کدام رویداد، از چه کانالی، به چه کسی برسد"
        actions={<Button variant="primary">اعلان دستی</Button>}
      />

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Stat label="ارسال امروز" value="۲۴۱" detail="پیامک و ایمیل" />
        <Stat label="نرخ تحویل" value="۹۸٪" detail="۷ روز اخیر" />
        <Stat label="ناموفق" value="۳" detail="ایمیل نامعتبر" />
        <Stat label="اعتبار پیامک" value="۱۲٬۴۰۰" detail="پیام باقی‌مانده" />
      </div>

      <Card muted>
        <CardTitle>سرویس‌های متصل</CardTitle>
        <Rows>
          <Row
            title="سرویس پیامک"
            subtitle="خط اختصاصی ۵۰۰۰۱۲۳۴"
            end={<Chip tone="ok">متصل</Chip>}
          />
          <Row
            title="سرویس ایمیل"
            subtitle="ارسال از دامنهٔ شرکت"
            end={<Chip tone="ok">متصل</Chip>}
          />
          <Row
            title="اعلان موبایل"
            subtitle="نیازمند اپلیکیشن نماینده"
            end={<Chip tone="warn">پیاده‌سازی نشده</Chip>}
          />
        </Rows>
      </Card>

      <Tabs
        label="بخش‌های اعلان"
        tabs={[
          { label: "رویدادها و کانال‌ها", content: <EventsTab /> },
          { label: "قالب‌ها", content: <TemplateTab /> },
          { label: "تاریخچهٔ ارسال", content: <LogTab /> },
        ]}
      />
    </>
  );
}
