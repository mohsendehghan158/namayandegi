"use client";

import { ReactNode, useEffect, useState } from "react";
import { ThemeToggle } from "./ThemeToggle";
import { CommandPalette } from "./CommandPalette";
import { NotificationBell } from "./NotificationBell";
import { SignOutButton } from "@/components/auth/SignOutButton";
import type { InboxItem } from "@/lib/mock-features";

export function Topbar({
  user,
  alert,
  searchLabel,
  app,
  inbox,
}: {
  user: string;
  alert?: ReactNode;
  searchLabel: string;
  app: "portal" | "admin";
  inbox: InboxItem[];
}) {
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <div className="flex flex-wrap items-center gap-3 border-b border-line2 bg-frame px-4.5 py-2.5">
        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          className="flex h-7.5 max-w-[340px] flex-1 cursor-pointer items-center gap-2 rounded-md border border-line bg-sub px-2.5 text-xs text-ink4 hover:border-ink4"
        >
          <span className="truncate">{searchLabel}</span>
          <kbd className="ms-auto shrink-0 rounded border border-line px-1 font-mono text-[10px]">
            ⌘K
          </kbd>
        </button>

        <span className="flex-1" />
        {alert}
        <NotificationBell items={inbox} />
        <ThemeToggle />
        <span className="text-xs text-ink3">{user}</span>
        <SignOutButton to={app === "admin" ? "/admin/login" : "/portal/login"} />
        <span
          aria-hidden="true"
          className="hatched h-7 w-7 rounded-full border border-dashed border-line"
        />
      </div>

      <CommandPalette
        app={app}
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
      />
    </>
  );
}
