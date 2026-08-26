"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavGroup } from "@/lib/nav";

export function Sidebar({ groups, brand }: { groups: NavGroup[]; brand: string }) {
  const pathname = usePathname();
  return (
    <aside className="flex shrink-0 flex-row gap-0.5 overflow-x-auto border-b border-line2 bg-sub p-2.5 md:w-[220px] md:flex-col md:overflow-visible md:border-b-0 md:border-e">
      <div className="hidden items-center gap-2 px-2 pt-1.5 pb-3.5 md:flex">
        <span className="hatched h-6.5 w-6.5 shrink-0 rounded-md border border-dashed border-line" />
        <span className="text-[12.5px] text-ink2">{brand}</span>
      </div>
      {groups.map((g, gi) => (
        <div key={gi} className="flex flex-row gap-0.5 md:flex-col">
          {g.label && (
            <span className="hidden whitespace-nowrap px-2 pt-3 pb-1 font-mono text-[9.5px] tracking-wider text-ink4 uppercase md:block">
              {g.label}
            </span>
          )}
          {g.items.map((item) => {
            const active =
              item.href === "/portal" || item.href === "/admin"
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 rounded-md px-2.5 py-1.5 text-[13px] whitespace-nowrap ${
                  active ? "bg-solid text-solid-fg" : "text-ink2 hover:bg-sub2"
                }`}
              >
                <span
                  className={`h-3.5 w-3.5 shrink-0 rounded-[3px] border ${
                    active ? "border-solid-fg/60" : "border-current opacity-45"
                  }`}
                />
                {item.label}
                {item.badge && (
                  <span
                    className={`ms-auto rounded-full border px-1.5 font-mono text-[10px] ${
                      active ? "border-solid-fg/60" : "border-current opacity-70"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      ))}
    </aside>
  );
}
