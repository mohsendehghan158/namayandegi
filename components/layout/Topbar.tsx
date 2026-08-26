import { ReactNode } from "react";
import { ThemeToggle } from "./ThemeToggle";

export function Topbar({
  user,
  alert,
  searchLabel,
}: {
  user: string;
  alert?: ReactNode;
  searchLabel: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-line2 bg-frame px-4.5 py-2.5">
      <form role="search" className="max-w-[340px] flex-1">
        <label htmlFor="app-search" className="sr-only">
          {searchLabel}
        </label>
        <input
          id="app-search"
          type="search"
          placeholder={searchLabel}
          className="h-7.5 w-full rounded-md border border-line bg-sub px-2.5 text-xs text-ink outline-none placeholder:text-ink4 focus:border-ink3"
        />
      </form>
      <span className="flex-1" />
      {alert}
      <ThemeToggle />
      <span className="text-xs text-ink3">{user}</span>
      <span
        aria-hidden="true"
        className="hatched h-7 w-7 rounded-full border border-dashed border-line"
      />
    </div>
  );
}
