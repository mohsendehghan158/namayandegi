import {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
  cloneElement,
  isValidElement,
  useId,
} from "react";
import { cn } from "@/lib/cn";

const control =
  "h-8 w-full rounded-md border border-line bg-sub px-2.5 text-[12.5px] text-ink outline-none placeholder:text-ink4 focus:border-ink3";

/**
 * Wraps a control in a real <label> and hands it the generated id, so clicking
 * the label focuses the control. Pass `srLabel` when the label should only be
 * announced (a quantity box under a product name, say).
 */
export function Field({
  label,
  hint,
  srLabel = false,
  children,
  className,
}: {
  label: ReactNode;
  hint?: ReactNode;
  srLabel?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const id = useId();
  const labelled =
    isValidElement<{ id?: string }>(children) && !children.props.id
      ? cloneElement(children, { id })
      : children;

  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <label
        htmlFor={id}
        className={cn("text-[11.5px] text-ink3", srLabel && "sr-only")}
      >
        {label}
      </label>
      {labelled}
      {hint && <span className="text-[11px] text-ink4">{hint}</span>}
    </div>
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(control, className)} />;
}

export function Textarea({
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      rows={3}
      {...props}
      className={cn(control, "h-auto min-h-[70px] resize-y py-2", className)}
    />
  );
}

/** Native select with the browser arrow replaced by a token-coloured chevron. */
export function Select({
  className,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <span className="relative flex min-w-0 items-center">
      <select
        {...props}
        className={cn(control, "appearance-none pe-7", className)}
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 10 6"
        className="pointer-events-none absolute end-2.5 h-1.5 w-2.5 text-ink4"
      >
        <path
          d="M1 1l4 4 4-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
    </span>
  );
}
