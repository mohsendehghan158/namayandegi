import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Field, Textarea } from "@/components/ui/Field";
import { Input } from "@/components/ui/Field";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { Timeline } from "@/components/ui/Timeline";
import { Placeholder, KV, Split, HLine } from "@/components/ui/Misc";
import { formatRial } from "@/lib/format";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const orderId = decodeURIComponent(id);

  return (
    <>
      <PageHeader
        title={<>سفارش <span className="font-mono">{orderId}</span></>}
        subtitle="نمایندگی فارس · کارشناس ۲ · ثبت ۲۹ آبان"
        actions={
          <>
            <Button>چاپ</Button>
            <Button>رد سفارش</Button>
            <Button variant="primary">تأیید و ارسال به انبار</Button>
          </>
        }
      />

      <Card className="border-stop bg-stop-soft">
        <Split>
          <Chip tone="stop">بلاک اعتباری</Chip>
          <span className="text-[12.5px]">
            مبلغ سفارش {formatRial(91_000_000)} از اعتبار آزاد {formatRial(12_000_000)} بیشتر است.
          </span>
          <HLine />
          <Button size="sm">افزایش موقت سقف</Button>
          <Button size="sm">آزادسازی یک‌باره</Button>
        </Split>
      </Card>

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[2fr_1fr]">
        <div className="flex flex-col gap-3.5">
          <Card padded={false}>
            <TableWrap>
              <Thead>
                <Tr>
                  <Th>کالا</Th>
                  <Th>تعداد</Th>
                  <Th>موجودی انبار</Th>
                  <Th>قیمت واحد</Th>
                  <Th>تخفیف</Th>
                  <Th>جمع</Th>
                  <Th>تأیید</Th>
                </Tr>
              </Thead>
              <Tbody>
                <Tr>
                  <Td>نام کالا نمونه ۱</Td>
                  <Td numeric>۲۰</Td>
                  <Td><Chip tone="ok">۱۴۰</Chip></Td>
                  <Td numeric>{formatRial(1_240_000)}</Td>
                  <Td numeric>۸٪</Td>
                  <Td numeric>{formatRial(22_816_000)}</Td>
                  <Td><Input defaultValue={20} className="w-14 text-center" /></Td>
                </Tr>
                <Tr>
                  <Td>نام کالا نمونه ۵</Td>
                  <Td numeric>۵۰</Td>
                  <Td><Chip tone="warn">۳۲</Chip></Td>
                  <Td numeric>{formatRial(410_000)}</Td>
                  <Td numeric>۹٪</Td>
                  <Td numeric>{formatRial(18_655_000)}</Td>
                  <Td><Input defaultValue={32} className="w-14 text-center" /></Td>
                </Tr>
                <Tr>
                  <Td>نام کالا نمونه ۷</Td>
                  <Td numeric>۱۵</Td>
                  <Td><Chip tone="ok">۹۰</Chip></Td>
                  <Td numeric>{formatRial(3_200_000)}</Td>
                  <Td numeric>۵٪</Td>
                  <Td numeric>{formatRial(45_600_000)}</Td>
                  <Td><Input defaultValue={15} className="w-14 text-center" /></Td>
                </Tr>
              </Tbody>
            </TableWrap>
            <div className="px-4 pb-3.5">
              <span className="text-[11.5px] text-ink3">
                ستون «تأیید» قابل ویرایش است — تحویل جزئی از همین‌جا ساخته می‌شود
              </span>
            </div>
          </Card>

          <Card>
            <CardTitle>تفکیک قیمت‌گذاری</CardTitle>
            <Placeholder height={90}>
              نمایش قواعد اعمال‌شده: لیست قیمت «نقره‌ای»، تخفیف حجمی ۵٪، تخفیف کمپین پاییز ۳٪
            </Placeholder>
          </Card>

          <Card>
            <CardTitle>یادداشت‌ها و تاریخچه</CardTitle>
            <Timeline
              steps={[
                { title: "ثبت توسط کارشناس ۲ از طرف نماینده", detail: "۲۹ آبان · ۱۱:۲۰", state: "done" },
                { title: "بلاک خودکار اعتباری", detail: "۲۹ آبان · ۱۱:۲۰ · سامانه", state: "now" },
              ]}
            />
            <Field label="افزودن یادداشت داخلی">
              <Textarea />
            </Field>
          </Card>
        </div>

        <div className="flex flex-col gap-3.5">
          <Card>
            <CardTitle>نماینده</CardTitle>
            <KV label="نام" value="نمایندگی فارس" />
            <KV label="سطح" value="طلایی" />
            <KV label="سقف اعتبار" value={formatRial(300_000_000)} />
            <KV label="مصرف‌شده" value={formatRial(288_000_000)} />
            <KV label="معوق" value="۰" />
            <Button size="sm" href="/admin/dealers/D-1008">پروندهٔ کامل نماینده</Button>
          </Card>
          <Card>
            <CardTitle>خلاصهٔ مالی</CardTitle>
            <KV label="جمع کالا" value={formatRial(87_071_000)} />
            <KV label="مالیات" value={formatRial(7_836_000)} />
            <KV label="حمل" value={formatRial(2_100_000)} />
            <KV label="جمع" value={formatRial(97_007_000)} total />
          </Card>
        </div>
      </div>
    </>
  );
}
