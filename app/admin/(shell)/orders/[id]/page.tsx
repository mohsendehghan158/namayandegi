import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { Timeline } from "@/components/ui/Timeline";
import { Placeholder, KV, Split, HLine } from "@/components/ui/Misc";
import { formatRial } from "@/lib/format";
import { adminOrders, findAdminOrder, findDealer, adminDealers } from "@/lib/mock";

// The mock data set is fixed, so anything outside it is a genuine 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return adminOrders.map((o) => ({ id: o.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const order = findAdminOrder(id);
  return { title: order ? `سفارش ${order.id}` : "سفارش یافت نشد" };
}

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = findAdminOrder(id);
  if (!order) notFound();

  const dealerRow =
    adminDealers.find((d) => d.name === order.dealer) ?? findDealer("D-1042");
  const blocked = order.status === "بلاک اعتباری";
  const freeCredit = dealerRow ? 300_000_000 - dealerRow.balance : 0;

  return (
    <>
      <PageHeader
        title={
          <>
            سفارش <span className="num">{order.id}</span>
          </>
        }
        subtitle={`${order.dealer} · ${order.rep} · ثبت ${order.date}`}
        actions={
          <>
            <Button>چاپ</Button>
            <Button>رد سفارش</Button>
            <Button variant="primary">تأیید و ارسال به انبار</Button>
          </>
        }
      />

      {blocked && (
        <Card className="border-stop bg-stop-soft">
          <Split>
            <Chip tone="stop">بلاک اعتباری</Chip>
            <span className="text-[12.5px]">
              مبلغ سفارش <span className="num">{formatRial(order.amount)}</span> از
              اعتبار آزاد <span className="num">{formatRial(freeCredit)}</span> بیشتر است.
            </span>
            <HLine />
            <Button size="sm">افزایش موقت سقف</Button>
            <Button size="sm">آزادسازی یک‌باره</Button>
          </Split>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[2fr_1fr]">
        <div className="flex flex-col gap-3.5">
          <Card padded={false}>
            <TableWrap caption={`اقلام سفارش ${order.id}`}>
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
                  <Td>
                    <Chip tone="ok">۱۴۰</Chip>
                  </Td>
                  <Td numeric>{formatRial(1_240_000)}</Td>
                  <Td numeric>۸٪</Td>
                  <Td numeric>{formatRial(22_816_000)}</Td>
                  <Td>
                    <Field label="تعداد تأییدشدهٔ کالای نمونه ۱" srLabel>
                      <Input defaultValue={20} className="w-14 text-center" />
                    </Field>
                  </Td>
                </Tr>
                <Tr>
                  <Td>نام کالا نمونه ۵</Td>
                  <Td numeric>۵۰</Td>
                  <Td>
                    <Chip tone="warn">۳۲</Chip>
                  </Td>
                  <Td numeric>{formatRial(410_000)}</Td>
                  <Td numeric>۹٪</Td>
                  <Td numeric>{formatRial(18_655_000)}</Td>
                  <Td>
                    <Field label="تعداد تأییدشدهٔ کالای نمونه ۵" srLabel>
                      <Input defaultValue={32} className="w-14 text-center" />
                    </Field>
                  </Td>
                </Tr>
                <Tr>
                  <Td>نام کالا نمونه ۷</Td>
                  <Td numeric>۱۵</Td>
                  <Td>
                    <Chip tone="ok">۹۰</Chip>
                  </Td>
                  <Td numeric>{formatRial(3_200_000)}</Td>
                  <Td numeric>۵٪</Td>
                  <Td numeric>{formatRial(45_600_000)}</Td>
                  <Td>
                    <Field label="تعداد تأییدشدهٔ کالای نمونه ۷" srLabel>
                      <Input defaultValue={15} className="w-14 text-center" />
                    </Field>
                  </Td>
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
                {
                  title: `ثبت توسط ${order.rep} از طرف نماینده`,
                  detail: `${order.date} · ۱۱:۲۰`,
                  state: "done",
                },
                {
                  title: blocked ? "بلاک خودکار اعتباری" : order.status,
                  detail: `${order.date} · ۱۱:۲۰ · سامانه`,
                  state: "now",
                },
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
            <KV label="نام" value={order.dealer} />
            <KV label="سطح" value={dealerRow?.level ?? "—"} />
            <KV label="مانده" value={formatRial(dealerRow?.balance ?? 0)} />
            <KV label="معوق" value={formatRial(dealerRow?.overdue ?? 0)} />
            <Button size="sm" href={`/admin/dealers/${dealerRow?.id ?? "D-1042"}`}>
              پروندهٔ کامل نماینده
            </Button>
          </Card>
          <Card>
            <CardTitle>خلاصهٔ مالی</CardTitle>
            <KV label="جمع کالا" value={formatRial(order.amount / 1.09 - 2_100_000)} />
            <KV label="مالیات" value={formatRial(order.amount - order.amount / 1.09)} />
            <KV label="حمل" value={formatRial(2_100_000)} />
            <KV label="جمع" value={formatRial(order.amount)} total />
          </Card>
        </div>
      </div>
    </>
  );
}
