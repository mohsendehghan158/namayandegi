"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/cn";
import { buildSearchIndex, searchEntries, type SearchEntry } from "@/lib/search-index";

/** Mounts the dialog only while open, so its state resets naturally each time. */
export function CommandPalette({
  app,
  open,
  onClose,
}: {
  app: "portal" | "admin";
  open: boolean;
  onClose: () => void;
}) {
  if (!open) return null;
  return <PaletteDialog app={app} onClose={onClose} />;
}

type Section = { group: string; entries: { entry: SearchEntry; index: number }[] };

/** Groups results while keeping each entry's flat index for arrow navigation. */
function toSections(results: SearchEntry[]): Section[] {
  const sections: Section[] = [];
  results.forEach((entry, index) => {
    const last = sections[sections.length - 1];
    if (last && last.group === entry.group) last.entries.push({ entry, index });
    else sections.push({ group: entry.group, entries: [{ entry, index }] });
  });
  return sections;
}

function PaletteDialog({
  app,
  onClose,
}: {
  app: "portal" | "admin";
  onClose: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  const index = useMemo(() => buildSearchIndex(app), [app]);
  const results = useMemo(() => searchEntries(index, query), [index, query]);
  const sections = useMemo(() => toSections(results), [results]);

  useEffect(() => {
    listRef.current
      ?.querySelector('[data-active="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function go(href: string) {
    onClose();
    router.push(href);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (results.length === 0) {
      if (e.key === "Escape") onClose();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(results[active].href);
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 pt-[12vh]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="جستجوی سریع"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={onKeyDown}
        className="flex max-h-[70vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-line bg-frame shadow-2xl"
      >
        <input
          autoFocus
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          placeholder="جستجوی صفحه، سفارش، نماینده، کالا…"
          aria-label="عبارت جستجو"
          className="border-b border-line2 bg-transparent px-4 py-3.5 text-sm text-ink outline-none placeholder:text-ink4"
        />

        <ul ref={listRef} className="m-0 flex-1 list-none overflow-y-auto p-1.5">
          {results.length === 0 && (
            <li className="px-3 py-6 text-center text-[12.5px] text-ink4">
              چیزی پیدا نشد.
            </li>
          )}
          {sections.map((section) => (
            <li key={section.group}>
              <div className="px-3 pt-2.5 pb-1 font-mono text-[9.5px] tracking-wider text-ink4 uppercase">
                {section.group}
              </div>
              <ul className="m-0 list-none p-0">
                {section.entries.map(({ entry, index: i }) => (
                  <li key={`${entry.href}-${i}`}>
                    <button
                      type="button"
                      data-active={i === active}
                      onMouseEnter={() => setActive(i)}
                      onClick={() => go(entry.href)}
                      className={cn(
                        "flex w-full cursor-pointer flex-col items-start gap-0.5 rounded-md px-3 py-2 text-start",
                        i === active ? "bg-sub2" : "hover:bg-sub"
                      )}
                    >
                      <span className="text-[13px] text-ink">{entry.title}</span>
                      <span className="text-[11px] text-ink3">{entry.subtitle}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3 border-t border-line2 px-3.5 py-2 text-[10.5px] text-ink4">
          <span>
            <kbd className="font-mono">↑↓</kbd> جابه‌جایی
          </span>
          <span>
            <kbd className="font-mono">Enter</kbd> باز کردن
          </span>
          <span>
            <kbd className="font-mono">Esc</kbd> بستن
          </span>
        </div>
      </div>
    </div>
  );
}
