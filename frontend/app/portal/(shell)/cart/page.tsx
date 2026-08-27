import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { KV, ProgressBar } from "@/components/ui/Misc";
import { formatRial } from "@/lib/format";

export const metadata: Metadata = { title: "سبد خرید" };

const lines = [
  { name: "نام کالا نمونه ۱", unit: "کارتن ۱۲", qty: 5, price: 1_240_000, discount: "۵٪", total: 5_890_000 },
  { name: "نام کالا نمونه ۲", unit: "بسته ۶", qty: 12, price: 890_000, discount: "۵٪", total: 10_146_000 },
  { name: "نام کالا نمونه ۵", unit: "عدد", qty: 30, price: 410_000, discount: "۹٪", total: 11_193_000 },
];

export default function CartPage() {
  return (
    <>
      <PageHeader
        title="سبد خرید"
        subtitle="۷ ردیف · ذخیره‌شده به‌صورت خودکار"
        actions={
          <>
            <Button>ذخیره به‌عنوان لیست</Button>
            <Button>خالی کردن</Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[2fr_1fr]">
        <Card padded={false}>
          <TableWrap>
            <Thead>
              <Tr>
                <Th>کالا</Th>
                <Th>واحد</Th>
                <Th>تعداد</Th>
                <Th>قیمت واحد</Th>
                <Th>تخفیف</Th>
                <Th>جمع</Th>
                <Th></Th>
              </Tr>
            </Thead>
            <Tbody>
              {lines.map((l) => (
                <Tr key={l.name}>
                  <Td>{l.name}</Td>
                  <Td>{l.unit}</Td>
                  <Td numeric>{l.qty}</Td>
                  <Td numeric>{formatRial(l.price)}</Td>
                  <Td numeric>{l.discount}</Td>
                  <Td numeric>{formatRial(l.total)}</Td>
                  <Td>
                    <Button size="sm">حذف</Button>
                  </Td>
                </Tr>
              ))}
              <Tr>
                <Td colSpan={7} className="whitespace-normal">
                  <Chip tone="warn">
                    حداقل سفارش کالای نمونه ۶ رعایت نشده — حداقل ۴ کارتن
                  </Chip>
                </Td>
              </Tr>
            </Tbody>
          </TableWrap>
        </Card>

        <div className="flex flex-col gap-3.5">
          <Card>
            <CardTitle>خلاصهٔ مالی</CardTitle>
            <KV label="جمع ناخالص" value={formatRial(28_950_000)} />
            <KV label="تخفیف ردیفی" value={`−${formatRial(1_721_000)}`} />
            <KV label="تخفیف سبد" value="−۰" />
            <KV label="مالیات بر ارزش افزوده" value={formatRial(2_459_000)} />
            <KV label="قابل پرداخت" value={formatRial(29_688_000)} total />
            <Button variant="dashed" size="sm">
              چرا این عدد؟ — تفکیک محاسبه
            </Button>
          </Card>
          <Card>
            <CardTitle>اثر روی اعتبار</CardTitle>
            <KV label="اعتبار آزاد فعلی" value={formatRial(42_000_000)} />
            <KV label="پس از این سفارش" value={formatRial(12_312_000)} />
            <ProgressBar percent={71} />
            <span className="text-[11.5px] text-ink3">۷۱٪ از سقف اعتبار مصرف می‌شود</span>
            <Button variant="primary" href="/portal/checkout">
              ادامه و بررسی نهایی
            </Button>
          </Card>
        </div>
      </div>
    </>
  );
}
