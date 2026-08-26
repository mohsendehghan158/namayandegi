import { ReactNode } from "react";

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-line p-6 text-center text-[12.5px] text-ink4">
      {children}
    </div>
  );
}

export function Placeholder({
  children,
  className = "",
  height,
}: {
  children: ReactNode;
  className?: string;
  height?: number | string;
}) {
  return (
    <div
      className={`hatched flex min-h-[60px] items-center justify-center rounded-md border border-dashed border-line p-2 text-center font-mono text-[10.5px] text-ink4 ${className}`}
      style={height ? { height } : undefined}
    >
      {children}
    </div>
  );
}

export function ProgressBar({ percent }: { percent: number }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-sub2">
      <div
        className="h-full bg-ink3"
        style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
      />
    </div>
  );
}

export function KV({
  label,
  value,
  total = false,
}: {
  label: ReactNode;
  value: ReactNode;
  total?: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-3 py-1.5 text-[12.5px] ${
        total ? "mt-1 border-t border-line pt-2.5 text-sm" : ""
      }`}
    >
      <span className="text-ink3">{label}</span>
      <b className="num font-medium text-ink">{value}</b>
    </div>
  );
}

export function Split({ children }: { children: ReactNode }) {
  return <div className="flex items-center gap-2.5">{children}</div>;
}

export function HLine() {
  return <span className="h-px flex-1 bg-line2" />;
}

export function FiltersBar({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2">{children}</div>;
}

export function FilterPill({ children }: { children: ReactNode }) {
  return (
    <span className="cursor-pointer rounded-md border border-line bg-sub px-2.5 py-1 text-xs text-ink3 hover:bg-sub2">
      {children} ▾
    </span>
  );
}

export function Pager({
  page,
  totalPages,
  summary,
}: {
  page: number;
  totalPages: number;
  summary?: string;
}) {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  return (
    <div className="flex items-center justify-center gap-1.5 py-2.5 text-xs text-ink3">
      <i className="rounded border border-line px-2 py-0.5 not-italic">‹</i>
      {pages.map((p) => (
        <i
          key={p}
          className={`rounded border px-2 py-0.5 not-italic ${
            p === page ? "border-ink bg-solid text-solid-fg" : "border-line"
          }`}
        >
          {p}
        </i>
      ))}
      <i className="rounded border border-line px-2 py-0.5 not-italic">›</i>
      {summary && <span className="ms-2">{summary}</span>}
    </div>
  );
}

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="rounded border border-line px-1.5 py-0.5 font-mono text-[9.5px] text-ink4">
      {children}
    </span>
  );
}
