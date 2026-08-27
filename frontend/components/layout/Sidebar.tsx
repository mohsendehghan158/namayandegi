"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import type { NavGroup } from "@/lib/nav";

export function Sidebar({ groups, brand }: { groups: NavGroup[]; brand: string }) {
  const pathname = usePathname();

  function isActive(href: string) {
    // Section roots ("/portal", "/admin") must match exactly, or they would
    // light up on every page beneath them.
    const isRoot = href === "/portal" || href === "/admin";
    return isRoot
      ? pathname === href
      : pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <nav
      aria-label={brand}
      className="flex shrink-0 flex-row gap-0.5 overflow-x-auto border-b border-line2 bg-sub p-2.5 md:w-[220px] md:flex-col md:overflow-visible md:border-b-0 md:border-e"
    >
      <div className="hidden items-center gap-2 px-2 pt-1.5 pb-3.5 md:flex">
        <span
          aria-hidden="true"
          className="hatched h-6.5 w-6.5 shrink-0 rounded-md border border-dashed border-line"
        />
        <span className="text-[12.5px] text-ink2">{brand}</span>
      </div>

      {groups.map((g, gi) => (
        <div key={gi} className="flex flex-row gap-0.5 md:flex-col">
          {g.label && (
            <span
              className="hidden px-2 pt-3 pb-1 font-mono text-[9.5px] tracking-wider whitespace-nowrap text-ink4 uppercase md:block"
              aria-hidden="true"
            >
              {g.label}
            </span>
          )}
          {g.items.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-md px-2.5 py-1.5 text-[13px] whitespace-nowrap",
                  active
                    ? "bg-invert text-invert-fg"
                    : "text-ink2 hover:bg-sub2"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-3.5 w-3.5 shrink-0 rounded-[3px] border",
                    active ? "border-invert-fg/60" : "border-current opacity-45"
                  )}
                />
                {item.label}
                {item.badge && (
                  <span
                    className={cn(
                      "ms-auto rounded-full border px-1.5 font-mono text-[10px]",
                      active ? "border-invert-fg/60" : "border-current opacity-70"
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
