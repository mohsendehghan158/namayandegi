import { AppShell } from "@/components/layout/AppShell";
import { Chip } from "@/components/ui/Chip";
import { portalNav } from "@/lib/nav";
import { formatRial } from "@/lib/format";
import { dealer } from "@/lib/mock";
import { portalInbox } from "@/lib/mock-features";

export default function PortalShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppShell
      groups={portalNav}
      brand="لوگو شرکت"
      user={dealer.name}
      searchLabel="جستجوی کالا، کد یا بارکد…"
      app="portal"
      inbox={portalInbox}
      switchLabel="پنل شرکت"
      switchHref="/admin"
      alert={
        <Chip tone="warn">
          اعتبار آزاد: <span className="num">{formatRial(dealer.freeCredit)}</span>
        </Chip>
      }
    >
      {children}
    </AppShell>
  );
}
