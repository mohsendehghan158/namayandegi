import { ReactNode } from "react";

/**
 * The page's h1. Every screen has exactly one, so headings inside cards can
 * start at h2 without skipping a level.
 */
export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start gap-3">
      <h1 className="m-0 text-[17px] font-semibold text-ink">{title}</h1>
      {actions && <div className="ms-auto flex flex-wrap gap-2">{actions}</div>}
      {subtitle && (
        <p className="-mt-1.5 basis-full text-xs text-ink3">{subtitle}</p>
      )}
    </div>
  );
}
