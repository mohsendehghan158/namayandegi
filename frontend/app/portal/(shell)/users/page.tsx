import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { TableWrap, Thead, Tbody, Tr, Th, Td } from "@/components/ui/Table";
import { Placeholder } from "@/components/ui/Misc";
import { portalUsers } from "@/lib/mock";

export const metadata: Metadata = { title: "کاربران نمایندگی" };

export default function PortalUsersPage() {
  return (
    <>
      <PageHeader
        title="کاربران نمایندگی"
        subtitle="هر کارمند حساب جدا با دسترسی محدود دارد"
        actions={<Button variant="primary">افزودن کاربر</Button>}
      />
      <TableWrap>
        <Thead>
          <Tr>
            <Th>نام</Th>
            <Th>موبایل</Th>
            <Th>نقش</Th>
            <Th>سقف ثبت سفارش</Th>
            <Th>آخرین ورود</Th>
            <Th>وضعیت</Th>
            <Th></Th>
          </Tr>
        </Thead>
        <Tbody>
          {portalUsers.map((u) => (
            <Tr key={u.name}>
              <Td>{u.name}</Td>
              <Td className="font-mono">{u.phone}</Td>
              <Td>{u.role}</Td>
              <Td numeric={u.orderLimit !== "نامحدود" && u.orderLimit !== "—"}>{u.orderLimit}</Td>
              <Td>{u.lastLogin}</Td>
              <Td>
                <Chip tone={u.active ? "ok" : "default"}>{u.active ? "فعال" : "غیرفعال"}</Chip>
              </Td>
              <Td><Button size="sm">ویرایش</Button></Td>
            </Tr>
          ))}
        </Tbody>
      </TableWrap>
      <Card muted>
        <CardTitle>دسترسی نقش‌ها</CardTitle>
        <Placeholder height={70}>
          ماتریس نقش × دسترسی: کاتالوگ، ثبت سفارش، مالی، مدارک، کاربران
        </Placeholder>
      </Card>
    </>
  );
}
