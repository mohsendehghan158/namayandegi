import { ReactNode } from "react";

export function Stat({
  label,
  value,
  detail,
  labelExtra,
}: {
  label: string;
  value: ReactNode;
  detail?: ReactNode;
  labelExtra?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-line bg-frame px-3.5 py-3">
      <span className="flex items-center gap-1.5 text-[11.5px] text-ink3">
        {label}
        {labelExtra}
      </span>
      {/* .num keeps the figure LTR and tabular so columns of stats line up. */}
      <span className="num text-xl font-semibold text-ink">{value}</span>
      {detail && <span className="text-[11px] text-ink4">{detail}</span>}
    </div>
  );
}
