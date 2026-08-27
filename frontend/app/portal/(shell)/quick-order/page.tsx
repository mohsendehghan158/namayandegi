import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Tabs } from "@/components/ui/Tabs";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { Placeholder, Split, HLine } from "@/components/ui/Misc";
import { formatRial } from "@/lib/format";

export const metadata: Metadata = { title: "سفارش سریع" };

function QuickEntryTable() {
  return (
    <Card>
      <TableWrap>
        <Thead>
          <Tr>
            <Th className="w-9">#</Th>
            <Th>کد کالا / بارکد</Th>
            <Th>نام</Th>
            <Th>واحد</Th>
            <Th>موجودی</Th>
            <Th>تعداد</Th>
            <Th>قیمت واحد</Th>
            <Th>جمع</Th>
            <Th></Th>
          </Tr>
        </Thead>
        <Tbody>
          <Tr>
            <Td>۱</Td>
            <Td className="font-mono">SKU-10241</Td>
            <Td>نام کالا نمونه ۱</Td>
            <Td>کارتن ۱۲</Td>
            <Td><Chip tone="ok">موجود</Chip></Td>
            <Td numeric>۵</Td>
            <Td numeric>{formatRial(1_240_000)}</Td>
            <Td numeric>{formatRial(6_200_000)}</Td>
            <Td><Button size="sm">حذف</Button></Td>
          </Tr>
          <Tr>
            <Td>۲</Td>
            <Td className="font-mono">SKU-10388</Td>
            <Td>نام کالا نمونه ۲</Td>
            <Td>بسته ۶</Td>
            <Td><Chip tone="warn">۴ عدد</Chip></Td>
            <Td numeric>۱۲</Td>
            <Td numeric>{formatRial(890_000)}</Td>
            <Td numeric>{formatRial(10_680_000)}</Td>
            <Td><Button size="sm">حذف</Button></Td>
          </Tr>
          <Tr>
            <Td>۳</Td>
            <Td className="font-mono">SKU-19999</Td>
            <Td colSpan={7}>
              <Chip tone="stop">کد کالا یافت نشد</Chip>
            </Td>
          </Tr>
          <Tr>
            <Td>۴</Td>
            <Td colSpan={8} className="text-ink4">
              کد را تایپ یا اسکن کنید…
            </Td>
          </Tr>
        </Tbody>
      </TableWrap>
      <Split>
        <span className="text-xs text-ink3">۲ ردیف معتبر · ۱ خطا</span>
        <HLine />
        <span className="text-sm">
          جمع: <b className="num font-semibold">{formatRial(16_880_000)}</b>
        </span>
        <Button>پاک کردن</Button>
        <Button variant="primary" href="/portal/cart">
          افزودن به سبد
        </Button>
      </Split>
    </Card>
  );
}

export default function QuickOrderPage() {
  return (
    <>
      <PageHeader
        title="سفارش سریع"
        subtitle="برای ثبت انبوه — کد کالا و تعداد را پشت سر هم وارد کنید"
      />

      <Tabs
        tabs={[
          { label: "جدول ورود سریع", content: <QuickEntryTable /> },
          {
            label: "آپلود اکسل",
            content: (
              <Card muted>
                <Placeholder height={90}>
                  فایل را اینجا رها کنید — ستون‌ها: کد کالا، تعداد، واحد (اختیاری)
                </Placeholder>
                <Split>
                  <Button size="sm">دانلود قالب نمونه</Button>
                  <HLine />
                  <span className="text-[11.5px] text-ink3">
                    پیش‌نمایش و تأیید قبل از افزودن
                  </span>
                </Split>
              </Card>
            ),
          },
          {
            label: "اسکن بارکد",
            content: (
              <Card muted>
                <Placeholder height={140}>دوربین یا اسکنر بارکد را متصل کنید</Placeholder>
              </Card>
            ),
          },
          {
            label: "از روی سفارش قبلی",
            content: (
              <Card muted>
                <Placeholder height={140}>انتخاب سفارش قبلی برای بارگذاری اقلام</Placeholder>
              </Card>
            ),
          },
        ]}
      />
    </>
  );
}
