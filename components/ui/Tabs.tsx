"use client";

import { KeyboardEvent, ReactNode, useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export type TabItem = { label: ReactNode; content: ReactNode; badge?: ReactNode };

/**
 * Follows the ARIA tabs pattern: only the active tab is in the tab order, and
 * arrow / Home / End move between tabs the way a native widget would.
 */
export function Tabs({
  tabs,
  defaultIndex = 0,
  label = "زبانه‌ها",
}: {
  tabs: TabItem[];
  defaultIndex?: number;
  label?: string;
}) {
  const [active, setActive] = useState(defaultIndex);
  const baseId = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const tabId = (i: number) => `${baseId}-tab-${i}`;
  const panelId = (i: number) => `${baseId}-panel-${i}`;

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    // RTL: ArrowLeft advances, ArrowRight goes back.
    const moves: Record<string, number> = { ArrowLeft: 1, ArrowRight: -1 };
    let next: number | null = null;

    if (e.key in moves) {
      next = (active + moves[e.key] + tabs.length) % tabs.length;
    } else if (e.key === "Home") {
      next = 0;
    } else if (e.key === "End") {
      next = tabs.length - 1;
    }

    if (next !== null) {
      e.preventDefault();
      setActive(next);
      refs.current[next]?.focus();
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="flex flex-wrap gap-0.5 border-b border-line"
      >
        {tabs.map((t, i) => (
          <button
            key={i}
            type="button"
            id={tabId(i)}
            role="tab"
            aria-selected={active === i}
            aria-controls={panelId(i)}
            tabIndex={active === i ? 0 : -1}
            ref={(el) => {
              refs.current[i] = el;
            }}
            onClick={() => setActive(i)}
            className={cn(
              "-mb-px flex cursor-pointer items-center gap-1.5 border-b-2 px-3.5 py-2 text-[12.5px]",
              active === i
                ? "border-ink text-ink"
                : "border-transparent text-ink3 hover:text-ink2"
            )}
          >
            {t.label}
            {t.badge}
          </button>
        ))}
      </div>

      {tabs.map((t, i) => (
        <div
          key={i}
          id={panelId(i)}
          role="tabpanel"
          aria-labelledby={tabId(i)}
          tabIndex={0}
          hidden={active !== i}
        >
          {active === i && t.content}
        </div>
      ))}
    </div>
  );
}
