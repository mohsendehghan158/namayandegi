import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Rows, Row } from "@/components/ui/Rows";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Placeholder, Split, HLine } from "@/components/ui/Misc";
import { adminNotices } from "@/lib/mock";
import { toPersianDigits } from "@/lib/format";

export const metadata: Metadata = { title: "بخشنامه‌ها" };

export default function AdminNoticesPage() {
  return (
    <>
      <PageHeader title="بخشنامه‌ها" actions={<Button variant="primary">بخشنامهٔ جدید</Button>} />
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[1fr_2fr]">
        <Card padded={false}>
          <Rows>
            {adminNotices.map((n) => (
              <div key={n.title} className="px-3.5">
                <Row
                  title={n.title}
                  subtitle={n.info}
                  end={<Chip tone={n.tone}>{toPersianDigits(n.read)} از {toPersianDigits(n.total)} خوانده</Chip>}
                />
              </div>
            ))}
          </Rows>
        </Card>
        <Card>
          <CardTitle>بخشنامهٔ جدید</CardTitle>
          <Field label="عنوان"><Input /></Field>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <Field label="مخاطب"><Select><option>همه / سطح / منطقه / فهرست</option></Select></Field>
            <Field label="اولویت"><Select><option>عادی</option></Select></Field>
          </div>
          <Field label="متن"><Textarea /></Field>
          <Field label="پیوست"><Placeholder height={56}>آپلود فایل</Placeholder></Field>
          <Placeholder height={38}>تیک: نیازمند تأیید مطالعه · ارسال پیامک اطلاع‌رسانی</Placeholder>
          <Split>
            <HLine />
            <Button>پیش‌نویس</Button>
            <Button variant="primary">انتشار</Button>
          </Split>
        </Card>
      </div>
      <Card muted>
        <CardTitle>گزارش مطالعه — تغییر لیست قیمت</CardTitle>
        <Placeholder height={70}>فهرست نمایندگانی که هنوز نخوانده‌اند + دکمهٔ یادآوری گروهی</Placeholder>
      </Card>
    </>
  );
}
