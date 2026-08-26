"use client";

import {
  HTMLAttributes,
  KeyboardEvent,
  ReactNode,
  TdHTMLAttributes,
  ThHTMLAttributes,
} from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/cn";

export function TableWrap({
  children,
  caption,
}: {
  children: ReactNode;
  caption?: string;
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-line">
      <table className="w-full min-w-max border-collapse text-[12.5px]">
        {caption && <caption className="sr-only">{caption}</caption>}
        {children}
      </table>
    </div>
  );
}

export function Thead({ children }: { children: ReactNode }) {
  return <thead>{children}</thead>;
}

export function Tr({ className, ...props }: HTMLAttributes<HTMLTableRowElement>) {
  return <tr className={cn(className)} {...props} />;
}

export function Th({ className, ...props }: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      scope="col"
      className={cn(
        "border-b border-line2 bg-sub px-3 py-2.5 text-start text-[11.5px] font-medium whitespace-nowrap text-ink3",
        className
      )}
      {...props}
    />
  );
}

export function Td({
  className,
  numeric = false,
  ...props
}: TdHTMLAttributes<HTMLTableCellElement> & { numeric?: boolean }) {
  return (
    <td
      className={cn("px-3 py-2.5 whitespace-nowrap", numeric && "num", className)}
      {...props}
    />
  );
}

/** Row separators are drawn per row so they never break at the last column. */
export function Tbody({
  className,
  ...props
}: HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <tbody
      className={cn(
        "[&>tr]:border-b [&>tr]:border-line2 [&>tr:last-child]:border-b-0",
        className
      )}
      {...props}
    />
  );
}

/** Stops a click inside an interactive row from also triggering the row link. */
export function StopClick({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
      className={cn(className)}
    >
      {children}
    </span>
  );
}

/**
 * A table row that navigates. Exposed as a link to assistive tech and operable
 * with Enter or Space, so it is not a mouse-only control.
 */
export function LinkRow({
  href,
  className,
  children,
  ...props
}: HTMLAttributes<HTMLTableRowElement> & { href: string }) {
  const router = useRouter();

  function activate(e: KeyboardEvent<HTMLTableRowElement>) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      router.push(href);
    }
  }

  return (
    <tr
      role="link"
      tabIndex={0}
      onClick={() => router.push(href)}
      onKeyDown={activate}
      className={cn(
        "cursor-pointer hover:bg-sub focus-visible:bg-sub focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
        className
      )}
      {...props}
    >
      {children}
    </tr>
  );
}
