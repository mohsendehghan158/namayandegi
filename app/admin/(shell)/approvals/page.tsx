import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Tabs } from "@/components/ui/Tabs";
import { TableWrap, Thead, Tbody, Tr, Th, Td, LinkRow, StopClick } from "@/components/ui/Table";
import { formatRial } from "@/lib/format";
import { approvalQueue } from "@/lib/mock";

export const metadata: Metadata = { title: "کارتابل تأیید سفارش" };

function ApprovalTable() {
  return (
    <TableWrap>
      <Thead>
        <Tr>
          <Th><input type="checkbox" /></Th>
          <Th>سفارش</Th>
          <Th>نماینده</Th>
          <Th>مبلغ</Th>
          <Th>اعتبار آزاد</Th>
          <Th>علت توقف</Th>
          <Th>معطلی</Th>
          <Th>اقدام</Th>
        </Tr>
      </Thead>
      <Tbody>
        {approvalQueue.map((a) => (
          <LinkRow key={a.order} href={`/admin/orders/${a.orderSlug}`}>
            <Td>
              <StopClick>
                <input type="checkbox" />
              </StopClick>
            </Td>
            <Td className="font-mono">{a.order}</Td>
            <Td>{a.dealer}</Td>
            <Td numeric>{formatRial(a.amount)}</Td>
            <Td numeric>{formatRial(a.freeCredit)}</Td>
            <Td>
              <Chip tone={a.reasonTone}>{a.reason}</Chip>
            </Td>
            <Td>{a.waiting}</Td>
            <Td>
              <StopClick className="flex gap-1.5">
                {a.action === "approve" && <Button size="sm" variant="primary">تأیید</Button>}
                {a.action === "raise" && <Button size="sm">افزایش سقف</Button>}
                {a.action === "release" && <Button size="sm">آزادسازی</Button>}
                <Button size="sm">رد</Button>
              </StopClick>
            </Td>
          </LinkRow>
        ))}
      </Tbody>
    </TableWrap>
  );
}

export default function ApprovalsPage() {
  return (
    <>
      <PageHeader
        title="کارتابل تأیید سفارش"
        subtitle="۹ سفارش در انتظار اقدام شما"
        actions={<Button>تأیید گروهی</Button>}
      />
      <Tabs
        tabs={[
          {
            label: "بررسی اعتبار",
            badge: <Chip tone="stop">۴</Chip>,
            content: <ApprovalTable />,
          },
          { label: "تأیید تخفیف", content: <ApprovalTable /> },
          { label: "تأیید موجودی", content: <ApprovalTable /> },
          { label: "درخواست لغو", content: <ApprovalTable /> },
        ]}
      />
    </>
  );
}
