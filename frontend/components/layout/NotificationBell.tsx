"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { toPersianDigits } from "@/lib/format";
import type { InboxItem } from "@/lib/mock-features";

const toneDot: Record<InboxItem["tone"], string> = {
  ok: "bg-ok",
  warn: "bg-warn",
  stop: "bg-stop",
  default: "bg-ink4",
};

export function NotificationBell({ items }: { items: InboxItem[] }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const unread = items.filter((i) => !i.read).length;

  useEffect(() => {
    if (!open) return;

    function onPointerDown(e: PointerEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={
          unread > 0 ? `اعلان‌ها، ${unread} خوانده‌نشده` : "اعلان‌ها"
        }
        className="relative flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-line text-ink3 hover:bg-sub"
      >
        <span aria-hidden="true" className="text-[13px] leading-none">
          ⌾
        </span>
        {unread > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-1 -end-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-stop px-1 font-mono text-[9px] text-white"
          >
            {toPersianDigits(unread)}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute end-0 top-9 z-40 flex max-h-[70vh] w-[330px] flex-col overflow-hidden rounded-lg border border-line bg-frame shadow-xl">
          <div className="flex items-center justify-between border-b border-line2 px-3.5 py-2.5">
            <span className="text-[12.5px] font-semibold text-ink">اعلان‌ها</span>
            <button
              type="button"
              className="cursor-pointer text-[11px] text-ink3 hover:text-accent"
            >
              همه را خوانده‌شده کن
            </button>
          </div>

          <ul className="m-0 flex-1 list-none divide-y divide-line2 overflow-y-auto p-0">
            {items.map((n) => (
              <li key={n.id}>
                <Link
                  href={n.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex gap-2.5 px-3.5 py-2.5 hover:bg-sub",
                    !n.read && "bg-sub/60"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full",
                      n.read ? "bg-transparent" : toneDot[n.tone]
                    )}
                  />
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span
                      className={cn(
                        "text-[12.5px] leading-snug",
                        n.read ? "text-ink2" : "font-medium text-ink"
                      )}
                    >
                      {n.title}
                    </span>
                    <span className="text-[11px] text-ink3">{n.detail}</span>
                    <span className="text-[10px] text-ink4">{n.at}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
