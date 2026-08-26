import { ReactNode } from "react";

export type TimelineStep = {
  title: ReactNode;
  detail?: ReactNode;
  state?: "done" | "now" | "pending";
};

export function Timeline({ steps }: { steps: TimelineStep[] }) {
  return (
    <div className="flex flex-col">
      {steps.map((s, i) => (
        <div key={i} className="relative grid grid-cols-[auto_1fr] gap-3 pb-3.5 last:pb-0">
          <div className="relative flex justify-center">
            <span
              className={`z-10 mt-1.5 h-2.5 w-2.5 rounded-full border-[1.5px] ${
                s.state === "done"
                  ? "border-ink3 bg-ink3"
                  : s.state === "now"
                    ? "border-accent bg-accent"
                    : "border-ink3 bg-frame"
              }`}
            />
            {i < steps.length - 1 && (
              <span className="absolute top-4 bottom-0 w-px bg-line" />
            )}
          </div>
          <div className="flex flex-col gap-0.5 pb-1">
            <b className="text-[12.5px] font-medium text-ink">{s.title}</b>
            {s.detail && <span className="text-[11px] text-ink4">{s.detail}</span>}
          </div>
        </div>
      ))}
    </div>
  );
}
