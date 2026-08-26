import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { Rows, Row } from "@/components/ui/Rows";
import { Timeline } from "@/components/ui/Timeline";
import { KV, Split } from "@/components/ui/Misc";
import { formatRial } from "@/lib/format";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const orderId = decodeURIComponent(id);

  return (
    <>
      <PageHeader
        title={
          <>
            سفارش <span className="font-mono">{orderId}</span>
          </>
        }
        subtitle="ثبت ۲۱ آبان ۱۴۰۴ · اعتباری ۳۰ روزه"
        actions={
          <>
            <Button>دانلود پیش‌فاکتور</Button>
            <Button>سفارش مجدد</Button>
            <Button href="/portal/orders">بازگشت</Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[2fr_1fr]">
        <div className="flex flex-col gap-3.5">
          <Card padded={false}>
            <TableWrap>
              <Thead>
                <Tr>
                  <Th>کالا</Th>
                  <Th>سفارش</Th>
                  <Th>تأییدشده</Th>
                  <Th>ارسال‌شده</Th>
                  <Th>قیمت واحد</Th>
                  <Th>جمع</Th>
                </Tr>
              </Thead>
              <Tbody>
                <Tr>
                  <Td>نام کالا نمونه ۱</Td>
                  <Td numeric>۵</Td>
                  <Td numeric>۵</Td>
                  <Td numeric>۵</Td>
                  <Td numeric>{formatRial(1_240_000)}</Td>
                  <Td numeric>{formatRial(5_890_000)}</Td>
                </Tr>
                <Tr>
                  <Td>نام کالا نمونه ۲</Td>
                  <Td numeric>۱۲</Td>
                  <Td numeric>۸</Td>
                  <Td numeric>۸</Td>
                  <Td numeric>{formatRial(890_000)}</Td>
                  <Td numeric>{formatRial(6_764_000)}</Td>
                </Tr>
                <Tr>
                  <Td colSpan={6} className="whitespace-normal">
                    <Chip tone="warn">
                      ۴ عدد از کالای نمونه ۲ در صف انتظار تأمین است
                    </Chip>
                  </Td>
                </Tr>
              </Tbody>
            </TableWrap>
          </Card>

          <Card>
            <CardTitle>محموله‌ها</CardTitle>
            <Rows>
              <Row
                title="محمولهٔ ۱ · بارنامه ۴۴۱۲"
                subtitle="۱۳ ردیف · باربری نمونه · ارسال ۲۴ آبان"
                end={
                  <>
                    <Chip tone="ok">تحویل شده</Chip>
                    <Button size="sm">رهگیری</Button>
                  </>
                }
              />
              <Row
                title="محمولهٔ ۲"
                subtitle="۴ عدد در انتظار تأمین"
                end={<Chip tone="warn">در صف</Chip>}
              />
            </Rows>
          </Card>
        </div>

        <div className="flex flex-col gap-3.5">
          <Card>
            <CardTitle>وضعیت</CardTitle>
            <Timeline
              steps={[
                { title: "ثبت سفارش", detail: "۲۱ آبان · ۰۹:۱۴", state: "done" },
                { title: "بررسی اعتبار", detail: "۲۱ آبان · ۱۰:۰۲ · تأیید خودکار", state: "done" },
                { title: "در انتظار تأیید مالی", detail: "علت: تخفیف خارج از سقف", state: "now" },
                { title: "تخصیص انبار" },
                { title: "ارسال" },
                { title: "تحویل" },
              ]}
            />
          </Card>
          <Card>
            <CardTitle>خلاصهٔ مالی</CardTitle>
            <KV label="جمع کالا" value={formatRial(12_654_000)} />
            <KV label="مالیات" value={formatRial(1_139_000)} />
            <KV label="جمع" value={formatRial(13_793_000)} total />
            <Split>
              <Chip>فاکتور رسمی: صادر نشده</Chip>
            </Split>
          </Card>
          <Card muted>
            <CardTitle>درخواست لغو</CardTitle>
            <Button size="sm">درخواست لغو سفارش</Button>
            <span className="text-[11.5px] text-ink3">
              تا قبل از تخصیص انبار امکان‌پذیر است
            </span>
          </Card>
        </div>
      </div>
    </>
  );
}
