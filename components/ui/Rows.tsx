import { HTMLAttributes, ReactNode } from "react";

export function Rows({ children }: { children: ReactNode }) {
  return <div className="flex flex-col">{children}</div>;
}

export function Row({
  title,
  subtitle,
  end,
  thumb,
  className = "",
  ...props
}: Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  title: ReactNode;
  subtitle?: ReactNode;
  end?: ReactNode;
  thumb?: ReactNode;
}) {
  return (
    <div
      className={`flex items-center gap-3 border-b border-line2 py-2.5 text-[12.5px] last:border-b-0 ${className}`}
      {...props}
    >
      {thumb}
      <div className="flex min-w-0 flex-col gap-0.5">
        <b className="text-[13px] font-medium text-ink">{title}</b>
        {subtitle && <span className="text-[11.5px] text-ink3">{subtitle}</span>}
      </div>
      {end && <div className="ms-auto flex items-center gap-2.5">{end}</div>}
    </div>
  );
}

export function Thumb({ className = "" }: { className?: string }) {
  return (
    <span
      className={`hatched h-11 w-11 shrink-0 rounded-md border border-dashed border-line ${className}`}
    />
  );
}
