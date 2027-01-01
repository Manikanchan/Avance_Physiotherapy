import { Button } from "@/components/ui/Button";
import { clinic } from "@/lib/clinic";

export function HomeCta() {
  return (
    <section className="relative overflow-hidden border-t border-lilac/25">
      <div className="absolute inset-0 bg-gradient-to-br from-plum via-[#4a1f7a] to-plum" />
      <div className="futuristic-grid absolute inset-0 opacity-55" aria-hidden />
      <div className="hero-scan opacity-50" aria-hidden />
      <div
        className="animate-pulse-soft pointer-events-none absolute left-[10%] top-[-20%] h-64 w-64 rounded-full bg-signal/15 blur-3xl"
        aria-hidden
      />
      <div className="relative container-narrow section-pad">
        <div className="fx-frame flex flex-col items-start justify-between gap-7 rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-6 text-white backdrop-blur-md sm:flex-row sm:items-center sm:gap-8 sm:p-8">
          <span className="hud-corner hud-tl" aria-hidden />
          <span className="hud-corner hud-tr" aria-hidden />
          <span className="hud-corner hud-bl" aria-hidden />
          <span className="hud-corner hud-br" aria-hidden />
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-[0.65rem] uppercase tracking-[0.28em] text-signal">
              <span className="signal-dot" aria-hidden />
              Begin
            </p>
            <h2 className="mt-3 font-display text-[1.85rem] leading-[1.12] tracking-[-0.04em] sm:text-4xl">
              Your next stronger chapter starts with one booking
            </h2>
            <p className="mt-3 max-w-lg text-[0.95rem] leading-relaxed text-lilac/90 sm:text-base">
              Tell us when works. We confirm, prepare, and guide the rest—
              clinic or home.
            </p>
          </div>
          <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:gap-3">
            <div className="hidden sm:contents">
              <Button href="/book" variant="light" className="sm:w-auto">
                {clinic.bookCta}
              </Button>
            </div>
            <Button
              href="/contact"
              variant="ghost"
              className="w-full border border-white/25 text-white hover:bg-white/10 sm:w-auto"
            >
              Contact
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
