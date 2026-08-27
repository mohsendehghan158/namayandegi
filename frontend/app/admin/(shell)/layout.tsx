import { AppShell } from "@/components/layout/AppShell";
import { Chip } from "@/components/ui/Chip";
import { requireStaff } from "@/lib/auth";
import { adminOrders } from "@/lib/data/admin";
import { toPersianDigits } from "@/lib/format";
import { adminInbox } from "@/lib/mock-features";
import { adminNav } from "@/lib/nav";

export default async function AdminShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireStaff();

  // شمارندهٔ هدر همان صفی است که دکمهٔ «تأییدها» باز می‌کند، نه عددی ثابت.
  const waiting = await adminOrders({ status: "credit_review" });

  return (
    <AppShell
      groups={adminNav}
      brand="پنل شرکت"
      user={user.name}
      searchLabel="جستجوی نماینده، سفارش، کالا، فاکتور…"
      app="admin"
      inbox={adminInbox}
      switchLabel="پرتال نماینده"
      switchHref="/portal"
      alert={
        waiting.length > 0 ? (
          <Chip tone="stop">
            <span className="num">{toPersianDigits(waiting.length)}</span> سفارش منتظر
            تأیید
          </Chip>
        ) : undefined
      }
    >
      {children}
    </AppShell>
  );
}
