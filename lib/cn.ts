import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// The project defines custom color tokens in globals.css. tailwind-merge needs to
// know they are colors so that e.g. `bg-frame` and `bg-sub` are treated as
// conflicting, and a caller's className reliably wins over a component's base class.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      color: [
        "paper",
        "frame",
        "sub",
        "sub2",
        "ink",
        "ink2",
        "ink3",
        "ink4",
        "line",
        "line2",
        "hatch",
        "accent",
        "accent-soft",
        "invert",
        "invert-fg",
        "ok",
        "ok-soft",
        "warn",
        "warn-soft",
        "stop",
        "stop-soft",
      ],
    },
  },
});

/** Merge conditional class names, with later Tailwind utilities winning conflicts. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
