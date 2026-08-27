import { ReactNode } from "react";
import Link from "next/link";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import type { NavGroup } from "@/lib/nav";
import type { InboxItem } from "@/lib/mock-features";

export function AppShell({
  groups,
  brand,
  user,
  alert,
  searchLabel,
  switchLabel,
  switchHref,
  app,
  inbox,
  children,
}: {
  groups: NavGroup[];
  brand: string;
  user: string;
  alert?: ReactNode;
  searchLabel: string;
  switchLabel: string;
  switchHref: string;
  app: "portal" | "admin";
  inbox: InboxItem[];
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-paper">
      <a href="#main" className="skip-link">
        پرش به محتوای اصلی
      </a>

      <header className="flex items-center gap-3 border-b border-line bg-frame px-4.5 py-2">
        <Link
          href="/"
          className="font-mono text-[11px] tracking-wider text-ink3 uppercase hover:text-ink2"
        >
          سامانه نمایندگان
        </Link>
        <span className="flex-1" />
        <Link
          href={switchHref}
          className="rounded-md border border-line px-2.5 py-1 text-xs text-ink2 hover:bg-sub"
        >
          {switchLabel}
        </Link>
      </header>

      <div className="p-4.5">
        <div className="flex min-h-[calc(100vh-110px)] flex-col overflow-hidden rounded-xl border border-line bg-frame md:flex-row">
          <Sidebar groups={groups} brand={brand} />
          <div className="flex min-w-0 flex-1 flex-col">
            <Topbar
              user={user}
              alert={alert}
              searchLabel={searchLabel}
              app={app}
              inbox={inbox}
            />
            <main id="main" className="flex flex-1 flex-col gap-4 p-5">
              {children}
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}
