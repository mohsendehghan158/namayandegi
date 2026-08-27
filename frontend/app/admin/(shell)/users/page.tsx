import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Tabs } from "@/components/ui/Tabs";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { companyUsers } from "@/lib/mock";

export const metadata: Metadata = { title: "کاربران و نقش‌ها" };

function CompanyUsersTab() {
  return (
    <TableWrap>
      <Thead>
        <Tr>
          <Th>نام</Th>
          <Th>نقش</Th>
          <Th>دامنهٔ دید</Th>
          <Th>دو عاملی</Th>
          <Th>آخرین ورود</Th>
          <Th>وضعیت</Th>
          <Th></Th>
        </Tr>
      </Thead>
      <Tbody>
        {companyUsers.map((u) => (
          <Tr key={u.name}>
            <Td>{u.name}</Td>
            <Td>{u.role}</Td>
            <Td>{u.scope}</Td>
            <Td>
              <Chip tone={u.twoFactor ? "ok" : "stop"}>{u.twoFactor ? "فعال" : "غیرفعال"}</Chip>
            </Td>
            <Td>{u.lastLogin}</Td>
            <Td><Chip tone={u.active ? "ok" : "default"}>{u.active ? "فعال" : "غیرفعال"}</Chip></Td>
            <Td><Button size="sm">ویرایش</Button></Td>
          </Tr>
        ))}
      </Tbody>
    </TableWrap>
  );
}

function AccessMatrix() {
  const rows = [
    { label: "مشاهدهٔ سفارش", sales: "همه", rep: "نمایندگان خودش", finance: "همه", warehouse: "انبار خودش" },
    { label: "تأیید تخفیف", sales: "✓", rep: "درخواست", finance: "—", warehouse: "—" },
    { label: "آزادسازی بلاک اعتباری", sales: "—", rep: "—", finance: "✓", warehouse: "—" },
    { label: "تغییر سقف اعتبار", sales: "—", rep: "—", finance: "✓", warehouse: "—" },
    { label: "صدور حواله", sales: "—", rep: "—", finance: "—", warehouse: "✓" },
    { label: "ویرایش لیست قیمت", sales: "✓", rep: "—", finance: "—", warehouse: "—" },
  ];
  return (
    <Card>
      <CardTitle>ماتریس دسترسی</CardTitle>
      <TableWrap>
        <Thead>
          <Tr>
            <Th>دسترسی</Th>
            <Th>مدیر فروش</Th>
            <Th>کارشناس</Th>
            <Th>مالی</Th>
            <Th>انبار</Th>
          </Tr>
        </Thead>
        <Tbody>
          {rows.map((r) => (
            <Tr key={r.label}>
              <Td>{r.label}</Td>
              <Td>{r.sales}</Td>
              <Td>{r.rep}</Td>
              <Td>{r.finance}</Td>
              <Td>{r.warehouse}</Td>
            </Tr>
          ))}
        </Tbody>
      </TableWrap>
    </Card>
  );
}

export default function CompanyUsersPage() {
  return (
    <>
      <PageHeader title="کاربران و نقش‌ها" actions={<Button variant="primary">کاربر جدید</Button>} />
      <Tabs
        tabs={[
          { label: "کاربران شرکت", content: <CompanyUsersTab /> },
          { label: "نقش‌ها و دسترسی", content: <AccessMatrix /> },
          { label: "تخصیص نماینده به کارشناس", content: <Card>تخصیص هر نماینده به یک کارشناس فروش</Card> },
          { label: "گزارش ممیزی", content: <Card>تاریخچهٔ اقدامات حساس کاربران</Card> },
        ]}
      />
    </>
  );
}
