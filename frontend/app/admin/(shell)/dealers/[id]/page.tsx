import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Stat } from "@/components/ui/Stat";
import { Tabs } from "@/components/ui/Tabs";
import { TableWrap, Thead, Tbody, Tr, Th, Td, LinkRow } from "@/components/ui/Table";
import { EmptyState, Placeholder, KV, ProgressBar } from "@/components/ui/Misc";
import { CreditControls } from "@/components/admin/CreditControls";
import { formatRial, toPersianDigits } from "@/lib/format";
import { adminDealers } from "@/lib/mock";
import {
  adminOrders,
  dealerProfile,
  type AdminOrderRow,
  type DealerProfile,
} from "@/lib/data/admin";

// با بک‌اند فعال این صفحه کوکی نشست می‌خواند، پس داینامیک است و این فهرست
// نادیده گرفته می‌شود. تنها مصرفش ساختِ پیش‌نمایش ایستاست که سرور ندارد.
export function generateStaticParams() {
  return adminDealers.map((dealer) => ({ id: dealer.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const dealer = await dealerProfile(id);

  return { title: dealer ? dealer.name : "نماینده یافت نشد" };
}

function SummaryTab({ dealer }: { dealer: DealerProfile }) {
  const credit = dealer.credit;

  return (
    <div className="flex flex-col gap-3.5">
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
        <Card>
          <CardTitle>اطلاعات پایه</CardTitle>
          <KV label="کد نمایندگی" value={dealer.id} />
          <KV label="قلمرو" value={dealer.province} />
          <KV label="کارشناس فروش" value={dealer.rep} />
          <KV label="سطح" value={dealer.level} />
          <KV label="عضویت از" value={dealer.joined} />
        </Card>

        <Card>
          <CardTitle
            right={credit?.blocked ? <Chip tone="stop">بلاک است</Chip> : undefined}
          >
            اعتبار
          </CardTitle>
          {credit === null ? (
            <EmptyState>حساب اعتباری برای این نمایندگی باز نشده است.</EmptyState>
          ) : (
            <>
              <KV label="سقف اعتبار" value={formatRial(credit.limit)} />
              <KV label="فاکتور باز" value={formatRial(credit.invoiced)} />
              <KV label="رزرو سفارش‌های تأییدشده" value={formatRial(credit.reserved)} />
              <KV label="معوق" value={formatRial(credit.overdue)} />
              <KV label="آزاد" value={formatRial(credit.free)} />
              <ProgressBar
                percent={credit.utilizationPercent}
                label="درصد مصرف اعتبار"
              />
              <CreditControls
                dealerId={dealer.numericId}
                currentLimit={credit.limit}
                blocked={credit.blocked}
              />
            </>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
        <Card>
          <CardTitle>خرید ۱۲ ماه</CardTitle>
          <Placeholder height={130}>نمودار میله‌ای ماهانه</Placeholder>
        </Card>
        <Card>
          <CardTitle>ترکیب سبد خرید</CardTitle>
          <Placeholder height={130}>سهم گروه‌های کالا · کالاهایی که نمی‌خرد</Placeholder>
        </Card>
      </div>
    </div>
  );
}

function OrdersTab({ orders }: { orders: AdminOrderRow[] }) {
  if (orders.length === 0) {
    return <EmptyState>سفارشی برای این نمایندگی ثبت نشده است.</EmptyState>;
  }

  return (
    <TableWrap caption="سفارش‌های این نماینده">
      <Thead>
        <Tr>
          <Th>شماره</Th>
          <Th>تاریخ</Th>
          <Th>ردیف</Th>
          <Th>مبلغ</Th>
          <Th>وضعیت</Th>
          <Th></Th>
        </Tr>
      </Thead>
      <Tbody>
        {orders.map((order) => (
          <LinkRow key={order.slug} href={`/admin/orders/${order.slug}`}>
            <Td className="font-mono">{order.id}</Td>
            <Td>{order.date}</Td>
            <Td numeric>{toPersianDigits(order.rows)}</Td>
            <Td numeric>{formatRial(order.amount)}</Td>
            <Td>
              <Chip tone={order.tone}>{order.status}</Chip>
            </Td>
            <Td>›</Td>
          </LinkRow>
        ))}
      </Tbody>
    </TableWrap>
  );
}

export default async function DealerProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const dealer = await dealerProfile(id);
  if (!dealer) notFound();

  const orders =
    dealer.numericId === null ? [] : await adminOrders({ dealer_id: dealer.numericId });

  const million = (value: number) => formatRial(Math.round(value / 100_000) / 10);
  const credit = dealer.credit;

  return (
    <>
      <PageHeader
        title={dealer.name}
        subtitle={
          <>
            <span className="font-mono">{dealer.id}</span> · {dealer.level} · عضویت از{" "}
            {dealer.joined}
          </>
        }
        actions={
          <>
            <Button>تغییر سطح</Button>
            <Button variant="primary">ویرایش</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Stat
          label="سقف اعتبار"
          value={million(credit?.limit ?? 0)}
          detail="میلیون ریال"
        />
        <Stat
          label="اعتبار آزاد"
          value={million(credit?.free ?? 0)}
          detail="میلیون ریال"
        />
        <Stat
          label="معوق"
          value={million(credit?.overdue ?? 0)}
          detail={credit && credit.overdue > 0 ? "نیازمند پیگیری" : "بدون معوقه"}
        />
        <Stat
          label="مصرف اعتبار"
          value={`${toPersianDigits(credit?.utilizationPercent ?? 0)}٪`}
          detail={
            <span className="mt-1 block">
              <ProgressBar
                percent={credit?.utilizationPercent ?? 0}
                label="درصد مصرف اعتبار"
              />
            </span>
          }
        />
      </div>

      <Tabs
        tabs={[
          { label: "خلاصه", content: <SummaryTab dealer={dealer} /> },
          { label: "سفارش‌ها", content: <OrdersTab orders={orders} /> },
          { label: "کاربران", content: <Card>کاربران این نمایندگی</Card> },
          { label: "مدارک و قرارداد", content: <Card>مدارک و قرارداد نمایندگی</Card> },
          {
            label: "قیمت و تخفیف اختصاصی",
            content: <Card>لیست قیمت و تخفیف‌های اختصاصی</Card>,
          },
        ]}
      />
    </>
  );
}
