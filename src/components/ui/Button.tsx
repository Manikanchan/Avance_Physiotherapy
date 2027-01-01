import Link from "next/link";
import { cn } from "@/lib/utils";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "light";

const variants: Record<Variant, string> = {
  primary:
    "bg-gradient-to-r from-rebecca to-[#7a3fd4] text-white shadow-[0_0_0_1px_rgba(94,234,212,0.35),0_0_28px_rgba(94,234,212,0.15),0_14px_40px_rgba(107,47,181,0.35)] hover:shadow-[0_0_0_1px_rgba(94,234,212,0.55),0_0_36px_rgba(94,234,212,0.22),0_18px_44px_rgba(107,47,181,0.42)] hover:-translate-y-0.5",
  secondary:
    "bg-white/80 text-plum border border-rebecca/15 hover:border-signal/50 hover:bg-white hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_rgba(94,234,212,0.25),0_12px_28px_rgba(40,20,70,0.08)] backdrop-blur-md",
  ghost: "bg-transparent text-ink hover:bg-lilac-soft/80",
  light:
    "bg-white text-plum shadow-[0_0_0_1px_rgba(94,234,212,0.4),0_0_20px_rgba(94,234,212,0.12),0_14px_36px_rgba(0,0,0,0.18)] hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_rgba(94,234,212,0.6),0_0_28px_rgba(94,234,212,0.2),0_18px_40px_rgba(0,0,0,0.2)]",
};

type Common = {
  children: ReactNode;
  className?: string;
  variant?: Variant;
};

type ButtonAsButton = Common &
  ComponentProps<"button"> & {
    href?: undefined;
  };

type ButtonAsLink = Common & {
  href: string;
  target?: string;
  rel?: string;
};

export function Button({
  children,
  className,
  variant = "primary",
  ...props
}: ButtonAsButton | ButtonAsLink) {
  const classes = cn(
    "tap-smooth inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold tracking-wide transition duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] disabled:pointer-events-none disabled:opacity-50 active:translate-y-0 active:scale-[0.98]",
    variants[variant],
    className,
  );

  if ("href" in props && props.href) {
    const { href, target, rel } = props;
    return (
      <Link href={href} target={target} rel={rel} className={classes}>
        {children}
      </Link>
    );
  }

  const buttonProps = props as ButtonAsButton;
  return (
    <button className={classes} {...buttonProps}>
      {children}
    </button>
  );
}
