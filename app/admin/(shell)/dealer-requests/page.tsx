import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Rows, Row } from "@/components/ui/Rows";
import { Field, Textarea } from "@/components/ui/Field";
import { EmptyState, Split, HLine } from "@/components/ui/Misc";
import { dealerRequests } from "@/lib/mock";

export const metadata: Metadata = { title: "درخواست‌های نمایندگی" };

export default function DealerRequestsPage() {
  return (
    <>
      <PageHeader title="درخواست‌های نمایندگی" subtitle="۴ درخواست در جریان" />

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Card muted>
          <CardTitle right={dealerRequests.received.length}>دریافت‌شده</CardTitle>
          <Rows>
            {dealerRequests.received.map((r) => (
              <Row key={r.name} title={r.name} subtitle={r.info} />
            ))}
          </Rows>
        </Card>
        <Card muted>
          <CardTitle right={dealerRequests.documents.length}>بررسی مدارک</CardTitle>
          <Rows>
            {dealerRequests.documents.map((r) => (
              <Row key={r.name} title={r.name} subtitle={r.info} end={<Chip tone="warn">منتظر</Chip>} />
            ))}
          </Rows>
        </Card>
        <Card muted>
          <CardTitle right={dealerRequests.finance.length}>تأیید مالی</CardTitle>
          <Rows>
            {dealerRequests.finance.map((r) => (
              <Row key={r.name} title={r.name} subtitle={r.info} />
            ))}
          </Rows>
        </Card>
        <Card muted>
          <CardTitle right={dealerRequests.contract.length}>عقد قرارداد</CardTitle>
          <EmptyState>موردی نیست</EmptyState>
        </Card>
      </div>

      <Card>
        <CardTitle>متقاضی ج — بررسی مدارک</CardTitle>
        <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
          <Rows>
            <Row title="پروانهٔ کسب" end={<Chip tone="ok">تأیید</Chip>} />
            <Row title="اجاره‌نامهٔ محل" end={<Chip tone="stop">ناخوانا — رد شد</Chip>} />
            <Row title="چک ضمانت" end={<Chip tone="warn">بارگذاری نشده</Chip>} />
          </Rows>
          <div className="flex flex-col gap-2">
            <Field label="پیام به متقاضی">
              <Textarea defaultValue="لطفاً اجاره‌نامه را با کیفیت بهتر و چک ضمانت را بارگذاری کنید." />
            </Field>
            <Split>
              <HLine />
              <Button>رد درخواست</Button>
              <Button variant="primary">ارسال درخواست اصلاح</Button>
            </Split>
          </div>
        </div>
      </Card>
    </>
  );
}
