import { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Card({
  className,
  muted = false,
  padded = true,
  ...props
}: HTMLAttributes<HTMLDivElement> & { muted?: boolean; padded?: boolean }) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-3 rounded-lg border border-line",
        muted ? "bg-sub" : "bg-frame",
        padded && "p-4",
        className
      )}
      {...props}
    />
  );
}

export function CardTitle({
  children,
  right,
  className,
  as: Tag = "h2",
}: {
  children: ReactNode;
  right?: ReactNode;
  className?: string;
  as?: "h2" | "h3";
}) {
  return (
    <Tag
      className={cn(
        "m-0 flex items-center gap-2 text-[13.5px] font-semibold text-ink",
        className
      )}
    >
      {children}
      {right && (
        <span className="ms-auto text-[11.5px] font-normal text-ink3">
          {right}
        </span>
      )}
    </Tag>
  );
}
