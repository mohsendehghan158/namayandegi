import { AppShell } from "@/components/layout/AppShell";
import { Chip } from "@/components/ui/Chip";
import { requireDealer } from "@/lib/auth";
import { creditCard, inbox } from "@/lib/data/portal";
import { formatRial } from "@/lib/format";
import { portalNav } from "@/lib/nav";

export default async function PortalShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // نگهبانی اینجاست، نه در proxy: خروجی ایستا هیچ‌کدام را ندارد و این
  // یکی هم‌زمان کاربر واقعی را برای هدر می‌آورد.
  const user = await requireDealer();
  const [credit, items] = await Promise.all([creditCard(), inbox()]);

  return (
    <AppShell
      groups={portalNav}
      brand={user.dealer?.name ?? "نمایندگی"}
      user={user.name}
      searchLabel="جستجوی کالا، کد یا بارکد…"
      app="portal"
      inbox={items}
      switchLabel="پنل شرکت"
      switchHref="/admin"
      alert={
        <Chip tone={credit.blocked ? "stop" : credit.free > 0 ? "warn" : "stop"}>
          {credit.blocked ? "اعتبار بلاک است" : "اعتبار آزاد: "}
          {!credit.blocked && <span className="num">{formatRial(credit.free)}</span>}
        </Chip>
      }
    >
      {children}
    </AppShell>
  );
}
