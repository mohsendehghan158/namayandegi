import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Field, Select, Input } from "@/components/ui/Field";
import { Tabs } from "@/components/ui/Tabs";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { Placeholder, Split, HLine } from "@/components/ui/Misc";
import { shipments } from "@/lib/mock";

export const metadata: Metadata = { title: "حواله و ارسال" };

function ShipmentsTab() {
  return (
    <TableWrap>
      <Thead>
        <Tr>
          <Th>حواله</Th>
          <Th>سفارش</Th>
          <Th>نماینده</Th>
          <Th>انبار</Th>
          <Th>اقلام</Th>
          <Th>وزن</Th>
          <Th>مقصد</Th>
          <Th>اقدام</Th>
        </Tr>
      </Thead>
      <Tbody>
        {shipments.map((s) => (
          <Tr key={s.id}>
            <Td className="font-mono">{s.id}</Td>
            <Td className="font-mono">{s.order}</Td>
            <Td>{s.dealer}</Td>
            <Td>{s.warehouse}</Td>
            <Td numeric>{s.items}</Td>
            <Td numeric>{s.weight}</Td>
            <Td>{s.dest}</Td>
            <Td>
              {s.stage === "ready" ? (
                <Button size="sm" variant="primary">شروع جمع‌آوری</Button>
              ) : (
                <Button size="sm">ثبت بارنامه</Button>
              )}
            </Td>
          </Tr>
        ))}
      </Tbody>
    </TableWrap>
  );
}

export default function ShippingPage() {
  return (
    <>
      <PageHeader
        title="حواله و ارسال"
        actions={
          <>
            <Button>چاپ برگهٔ جمع‌آوری</Button>
            <Button variant="primary">ثبت بارنامه</Button>
          </>
        }
      />
      <Tabs
        tabs={[
          { label: "آمادهٔ جمع‌آوری", badge: <Chip>۷</Chip>, content: <ShipmentsTab /> },
          { label: "بسته‌بندی", content: <ShipmentsTab /> },
          { label: "آمادهٔ ارسال", content: <ShipmentsTab /> },
          { label: "در راه", content: <ShipmentsTab /> },
          { label: "تحویل‌شده", content: <ShipmentsTab /> },
        ]}
      />
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
        <Card>
          <CardTitle>ثبت بارنامه</CardTitle>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <Field label="باربری"><Select><option>باربری نمونه</option></Select></Field>
            <Field label="شمارهٔ بارنامه"><Input /></Field>
            <Field label="تعداد بسته"><Input defaultValue="۳" /></Field>
            <Field label="کرایه"><Select><option>پس‌کرایه</option></Select></Field>
          </div>
          <Split>
            <HLine />
            <Button variant="primary">ثبت و اطلاع به نماینده</Button>
          </Split>
        </Card>
        <Card muted>
          <CardTitle right="فاز ۲">تأیید تحویل</CardTitle>
          <Placeholder height={90}>آپلود امضا یا عکس رسید تحویل توسط راننده / نماینده</Placeholder>
        </Card>
      </div>
    </>
  );
}
