import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  eyebrow: string;
  title: string;
  description?: string;
  children?: ReactNode;
  className?: string;
};

/** Shared futuristic hero band for inner site pages. */
export function PageHero({
  eyebrow,
  title,
  description,
  children,
  className,
}: Props) {
  return (
    <section
      className={cn(
        "relative overflow-hidden bg-plum px-4 pb-14 pt-14 text-white sm:px-8 sm:pb-16 sm:pt-20 lg:px-12",
        className,
      )}
    >
      <div className="futuristic-grid absolute inset-0 opacity-80" aria-hidden />
      <div
        className="exercise-pattern absolute inset-0 opacity-25"
        aria-hidden
      />
      <div className="hero-scan opacity-60" aria-hidden />
      <div
        className="pointer-events-none absolute -right-16 top-[-20%] h-72 w-72 rounded-full bg-signal/10 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -left-10 bottom-[-30%] h-64 w-64 rounded-full bg-rebecca/35 blur-3xl"
        aria-hidden
      />

      <div className="relative container-narrow">
        <div className="fx-frame max-w-3xl rounded-[1.5rem] border border-white/10 bg-white/[0.03] p-5 backdrop-blur-md sm:p-8">
          <span className="hud-corner hud-tl" aria-hidden />
          <span className="hud-corner hud-tr" aria-hidden />
          <span className="hud-corner hud-bl" aria-hidden />
          <span className="hud-corner hud-br" aria-hidden />

          <p className="inline-flex items-center gap-2 font-mono text-[0.65rem] uppercase tracking-[0.28em] text-signal">
            <span className="signal-dot" aria-hidden />
            {eyebrow}
          </p>
          <h1 className="mt-4 font-display text-4xl tracking-[-0.04em] sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          {description ? (
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-lilac/90 sm:text-lg">
              {description}
            </p>
          ) : null}
          {children ? <div className="mt-6">{children}</div> : null}
        </div>
      </div>
    </section>
  );
}
