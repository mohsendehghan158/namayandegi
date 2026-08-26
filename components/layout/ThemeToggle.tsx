"use client";

import { useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";
import {
  getServerTheme,
  getTheme,
  setTheme,
  subscribeToTheme,
  type Theme,
} from "@/lib/theme";

const options: { value: Theme; glyph: string; title: string }[] = [
  { value: "light", glyph: "☀", title: "روشن" },
  { value: "dark", glyph: "☾", title: "تیره" },
  { value: "system", glyph: "◐", title: "هماهنگ با سیستم" },
];

export function ThemeToggle() {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getTheme,
    getServerTheme
  );

  return (
    <div
      role="radiogroup"
      aria-label="انتخاب پوسته"
      className="flex overflow-hidden rounded-md border border-line"
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={theme === o.value}
          aria-label={o.title}
          title={o.title}
          onClick={() => setTheme(o.value)}
          className={cn(
            "w-7 cursor-pointer py-1 text-[11px] leading-none",
            "border-line not-first:border-s",
            theme === o.value
              ? "bg-invert text-invert-fg"
              : "text-ink3 hover:bg-sub"
          )}
        >
          <span aria-hidden="true">{o.glyph}</span>
        </button>
      ))}
    </div>
  );
}
