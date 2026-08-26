import { ReactNode } from "react";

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
      <h2 className="m-0 text-[17px] font-semibold text-ink">{title}</h2>
      {actions && <div className="ms-auto flex gap-2">{actions}</div>}
      {subtitle && (
        <p className="-mt-1.5 basis-full text-xs text-ink3">{subtitle}</p>
      )}
    </div>
  );
}
