"use client";

import { HTMLAttributes, ReactNode, TdHTMLAttributes, ThHTMLAttributes } from "react";
import { useRouter } from "next/navigation";

export function TableWrap({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-line">
      <table className="w-full min-w-max border-collapse text-[12.5px]">
        {children}
      </table>
    </div>
  );
}

export function Thead({ children }: { children: ReactNode }) {
  return <thead>{children}</thead>;
}

export function Tr({ className = "", ...props }: HTMLAttributes<HTMLTableRowElement>) {
  return <tr className={className} {...props} />;
}

export function Th({ className = "", ...props }: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      className={`whitespace-nowrap border-b border-line2 bg-sub px-3 py-2.5 text-start text-[11.5px] font-medium text-ink3 ${className}`}
      {...props}
    />
  );
}

export function Td({
  className = "",
  numeric = false,
  ...props
}: TdHTMLAttributes<HTMLTableCellElement> & { numeric?: boolean }) {
  return (
    <td
      className={`whitespace-nowrap border-b border-line2 px-3 py-2.5 last:border-b-0 ${
        numeric ? "num" : ""
      } ${className}`}
      {...props}
    />
  );
}

export function Tbody({ className = "", ...props }: HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <tbody
      className={`[&>tr:last-child>td]:border-b-0 ${className}`}
      {...props}
    />
  );
}

export function ClickRow({
  className = "",
  ...props
}: HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr
      className={`cursor-pointer hover:bg-sub ${className}`}
      {...props}
    />
  );
}

export function StopClick({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span onClick={(e) => e.stopPropagation()} className={className}>
      {children}
    </span>
  );
}

export function LinkRow({
  href,
  className = "",
  ...props
}: HTMLAttributes<HTMLTableRowElement> & { href: string }) {
  const router = useRouter();
  return (
    <tr
      onClick={() => router.push(href)}
      className={`cursor-pointer hover:bg-sub ${className}`}
      {...props}
    />
  );
}
