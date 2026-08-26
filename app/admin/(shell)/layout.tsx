import { AppShell } from "@/components/layout/AppShell";
import { Chip } from "@/components/ui/Chip";
import { adminNav } from "@/lib/nav";
import { adminInbox } from "@/lib/mock-features";

export default function AdminShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppShell
      groups={adminNav}
      brand="پنل شرکت"
      user="مدیر فروش"
      searchLabel="جستجوی نماینده، سفارش، کالا، فاکتور…"
      app="admin"
      inbox={adminInbox}
      switchLabel="پرتال نماینده"
      switchHref="/portal"
      alert={<Chip tone="stop">۹ سفارش منتظر تأیید</Chip>}
    >
      {children}
    </AppShell>
  );
}
