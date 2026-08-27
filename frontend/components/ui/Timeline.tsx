import { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type TimelineStep = {
  title: ReactNode;
  detail?: ReactNode;
  state?: "done" | "now" | "pending";
};

const stateLabel: Record<NonNullable<TimelineStep["state"]>, string> = {
  done: "انجام شده",
  now: "مرحلهٔ جاری",
  pending: "انجام نشده",
};

/** An ordered process, so it renders as an ordered list. */
export function Timeline({ steps }: { steps: TimelineStep[] }) {
  return (
    <ol className="m-0 flex list-none flex-col p-0">
      {steps.map((s, i) => {
        const state = s.state ?? "pending";
        return (
          <li key={i} className="grid grid-cols-[auto_1fr] gap-3 pb-3.5 last:pb-0">
            <div className="relative flex justify-center">
              <span
                aria-hidden="true"
                className={cn(
                  "z-10 mt-1.5 h-2.5 w-2.5 rounded-full border-[1.5px]",
                  state === "done" && "border-ink3 bg-ink3",
                  state === "now" && "border-accent bg-accent",
                  state === "pending" && "border-ink3 bg-frame"
                )}
              />
              {i < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className="absolute top-4 bottom-0 w-px bg-line"
                />
              )}
            </div>
            <div className="flex flex-col gap-0.5 pb-1">
              <b className="text-[12.5px] font-medium text-ink">
                {s.title}
                <span className="sr-only"> — {stateLabel[state]}</span>
              </b>
              {s.detail && (
                <span className="text-[11px] text-ink4">{s.detail}</span>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
