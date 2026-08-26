import { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Dividers live on the list, not the item, so they still render correctly when
 * each row is wrapped in a link or a padding element.
 */
export function Rows({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col divide-y divide-line2", className)}>
      {children}
    </div>
  );
}

export function Row({
  title,
  subtitle,
  end,
  thumb,
  className,
  ...props
}: Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  title: ReactNode;
  subtitle?: ReactNode;
  end?: ReactNode;
  thumb?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 py-2.5 text-[12.5px]",
        className
      )}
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

export function Thumb({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "hatched h-11 w-11 shrink-0 rounded-md border border-dashed border-line",
        className
      )}
    />
  );
}
