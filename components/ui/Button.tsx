import { ButtonHTMLAttributes, forwardRef } from "react";
import Link from "next/link";

type Variant = "default" | "primary" | "ghost" | "dashed";
type Size = "md" | "sm";

const base =
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md border text-[12.5px] transition-colors disabled:opacity-50 disabled:pointer-events-none cursor-pointer";

const variants: Record<Variant, string> = {
  default: "border-line bg-frame text-ink2 hover:bg-sub",
  primary: "border-solid bg-solid text-solid-fg hover:opacity-90",
  ghost: "border-transparent bg-transparent text-ink2 hover:bg-sub",
  dashed: "border-line border-dashed bg-transparent text-ink4 hover:text-ink3",
};

const sizes: Record<Size, string> = {
  md: "h-8 px-3.5",
  sm: "h-6.5 px-2.5 text-[11.5px]",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  href?: string;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = "", variant = "default", size = "md", href, ...props }, ref) => {
    const cls = `${base} ${variants[variant]} ${sizes[size]} ${className}`;
    if (href) {
      return (
        <Link href={href} className={cls}>
          {props.children}
        </Link>
      );
    }
    return <button ref={ref} className={cls} {...props} />;
  }
);
Button.displayName = "Button";
