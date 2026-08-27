import { AnchorHTMLAttributes, ButtonHTMLAttributes, forwardRef } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";

type Variant = "default" | "primary" | "ghost" | "dashed";
type Size = "md" | "sm";

const base =
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md border text-[12.5px] transition-colors cursor-pointer disabled:opacity-50 disabled:pointer-events-none";

const variants: Record<Variant, string> = {
  default: "border-line bg-frame text-ink2 hover:bg-sub",
  primary: "border-invert bg-invert text-invert-fg hover:opacity-90",
  ghost: "border-transparent bg-transparent text-ink2 hover:bg-sub",
  dashed: "border-line border-dashed bg-transparent text-ink4 hover:text-ink3",
};

const sizes: Record<Size, string> = {
  md: "h-8 px-3.5",
  sm: "h-6.5 px-2.5 text-[11.5px]",
};

type SharedProps = { variant?: Variant; size?: Size };

export type ButtonProps = SharedProps &
  ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };

export type ButtonLinkProps = SharedProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & { href: string };

/**
 * Renders a `<button>`, or a Next `<Link>` when `href` is given. Both branches
 * forward every prop they are handed, so handlers, aria-* and refs survive.
 */
export const Button = forwardRef<
  HTMLButtonElement | HTMLAnchorElement,
  ButtonProps | ButtonLinkProps
>(function Button(props, ref) {
  const { className, variant = "default", size = "md", ...rest } = props;
  const cls = cn(base, variants[variant], sizes[size], className);

  if (typeof rest.href === "string") {
    const { href, ...anchorProps } = rest as ButtonLinkProps;
    return (
      <Link
        {...anchorProps}
        href={href}
        ref={ref as React.Ref<HTMLAnchorElement>}
        className={cls}
      />
    );
  }

  return (
    <button
      type="button"
      {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
      ref={ref as React.Ref<HTMLButtonElement>}
      className={cls}
    />
  );
});
