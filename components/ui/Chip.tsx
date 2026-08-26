import { ReactNode } from "react";

type Tone = "default" | "ok" | "warn" | "stop" | "filled";

const tones: Record<Tone, string> = {
  default: "border-line text-ink3",
  ok: "border-ok text-ok",
  warn: "border-warn text-warn",
  stop: "border-stop text-stop",
  filled: "border-solid bg-solid text-solid-fg",
};

export function Chip({
  tone = "default",
  children,
  className = "",
}: {
  tone?: Tone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
