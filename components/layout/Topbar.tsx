import { ReactNode } from "react";

export function Topbar({ user, alert }: { user: string; alert?: ReactNode }) {
  return (
    <div className="flex items-center gap-3 border-b border-line2 bg-frame px-4.5 py-2.5">
      <div className="flex h-7.5 max-w-[340px] flex-1 items-center rounded-md border border-line bg-sub px-2.5 text-xs text-ink4">
        جستجو…
      </div>
      <span className="flex-1" />
      {alert}
      <span className="text-xs text-ink3">{user}</span>
      <span className="hatched h-7 w-7 rounded-full border border-dashed border-line" />
    </div>
  );
}
