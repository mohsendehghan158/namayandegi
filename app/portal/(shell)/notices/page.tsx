import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Rows, Row } from "@/components/ui/Rows";
import { Placeholder, Split, HLine } from "@/components/ui/Misc";
import { notices } from "@/lib/mock";

export const metadata: Metadata = { title: "بخشنامه‌ها" };

export default function NoticesPage() {
  const featured = notices[0];
  return (
    <>
      <PageHeader title="بخشنامه‌ها و اطلاعیه‌ها" />
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[1fr_2fr]">
        <Card padded={false}>
          <Rows>
            {notices.map((n) => (
              <div key={n.id} className="px-3.5">
                <Row
                  title={n.title}
                  subtitle={n.date}
                  end={
                    n.isNew ? (
                      <Chip tone="stop">جدید</Chip>
                    ) : (
                      <Chip tone="ok">خوانده شد</Chip>
                    )
                  }
                />
              </div>
            ))}
          </Rows>
        </Card>
        <Card>
          <CardTitle right="۲۷ آبان ۱۴۰۴">{featured.title}</CardTitle>
          <Placeholder height={180}>متن بخشنامه</Placeholder>
          <Split>
            <Button size="sm">دانلود پیوست</Button>
            <HLine />
            <Button variant="primary">خواندم و تأیید می‌کنم</Button>
          </Split>
        </Card>
      </div>
    </>
  );
}
