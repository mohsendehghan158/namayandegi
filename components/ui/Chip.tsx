import { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type Tone = "default" | "ok" | "warn" | "stop" | "filled";

const tones: Record<Tone, string> = {
  default: "border-line text-ink3",
  ok: "border-ok text-ok",
  warn: "border-warn text-warn",
  stop: "border-stop text-stop",
  filled: "border-invert bg-invert text-invert-fg",
};

export function Chip({
  tone = "default",
  children,
  className,
}: {
  tone?: Tone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] whitespace-nowrap",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
