"use client";

import { ReactNode, useState } from "react";

export function Tabs({
  tabs,
  defaultIndex = 0,
}: {
  tabs: { label: ReactNode; content: ReactNode; badge?: ReactNode }[];
  defaultIndex?: number;
}) {
  const [active, setActive] = useState(defaultIndex);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-0.5 border-b border-line" role="tablist">
        {tabs.map((t, i) => (
          <button
            key={i}
            role="tab"
            aria-selected={active === i}
            onClick={() => setActive(i)}
            className={`-mb-px flex items-center gap-1.5 border-b-2 px-3.5 py-2 text-[12.5px] cursor-pointer ${
              active === i
                ? "border-ink text-ink"
                : "border-transparent text-ink3 hover:text-ink2"
            }`}
          >
            {t.label}
            {t.badge}
          </button>
        ))}
      </div>
      <div>{tabs[active]?.content}</div>
    </div>
  );
}
