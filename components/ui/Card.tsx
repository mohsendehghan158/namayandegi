import { HTMLAttributes, ReactNode } from "react";

export function Card({
  className = "",
  muted = false,
  padded = true,
  ...props
}: HTMLAttributes<HTMLDivElement> & { muted?: boolean; padded?: boolean }) {
  return (
    <div
      className={`flex flex-col gap-3 rounded-lg border border-line ${
        muted ? "bg-sub" : "bg-frame"
      } ${padded ? "p-4" : ""} min-w-0 ${className}`}
      {...props}
    />
  );
}

export function CardTitle({
  children,
  right,
  className = "",
}: {
  children: ReactNode;
  right?: ReactNode;
  className?: string;
}) {
  return (
    <h3
      className={`m-0 flex items-center gap-2 text-[13.5px] font-semibold text-ink ${className}`}
    >
      {children}
      {right && (
        <span className="ms-auto text-[11.5px] font-normal text-ink3">
          {right}
        </span>
      )}
    </h3>
  );
}
