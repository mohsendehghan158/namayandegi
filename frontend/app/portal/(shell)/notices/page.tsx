import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Rows, Row } from "@/components/ui/Rows";
import { EmptyState, Placeholder, Split, HLine } from "@/components/ui/Misc";
import { notices } from "@/lib/data/portal";

export const metadata: Metadata = { title: "بخشنامه‌ها" };

export default async function NoticesPage() {
  const items = await notices();
  const featured = items[0];

  if (featured === undefined) {
    return (
      <>
        <PageHeader title="بخشنامه‌ها و اطلاعیه‌ها" />
        <EmptyState>هنوز بخشنامه‌ای منتشر نشده است.</EmptyState>
      </>
    );
  }

  return (
    <>
      <PageHeader title="بخشنامه‌ها و اطلاعیه‌ها" />
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[1fr_2fr]">
        <Card padded={false}>
          <Rows>
            {items.map((n) => (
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
          <CardTitle right={featured.date}>{featured.title}</CardTitle>
          {featured.body ? (
            <p className="m-0 whitespace-pre-line text-[12.5px] leading-6 text-ink2">
              {featured.body}
            </p>
          ) : (
            <Placeholder height={180}>متن بخشنامه</Placeholder>
          )}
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
