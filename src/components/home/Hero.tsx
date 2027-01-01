import { ArrowRight } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { HeroPhotoStage } from "@/components/home/HeroPhotoStage";
import { Button } from "@/components/ui/Button";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { clinic } from "@/lib/clinic";

type Props = {
  photoUrl?: string | null;
  photoAlt?: string;
};

function OrbitFigure({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 280 280" className={className} aria-hidden>
      <circle cx="118" cy="72" r="16" fill="white" />
      <path
        d="M118 90 C110 125 104 155 98 185"
        fill="none"
        stroke="white"
        strokeWidth="11"
        strokeLinecap="round"
      />
      <path
        d="M112 108 C88 92 62 70 42 48"
        fill="none"
        stroke="currentColor"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <circle cx="42" cy="48" r="7" fill="#5eead4" />
      <path
        d="M110 120 L155 145"
        fill="none"
        stroke="currentColor"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <circle cx="155" cy="145" r="7" fill="#5eead4" />
      <path
        d="M98 185 L72 248"
        fill="none"
        stroke="white"
        strokeWidth="11"
        strokeLinecap="round"
      />
      <path
        d="M98 185 L138 248"
        fill="none"
        stroke="white"
        strokeWidth="11"
        strokeLinecap="round"
      />
      <path
        d="M188 245 V70"
        fill="none"
        stroke="white"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M188 70 C238 70 258 105 258 138 C258 172 236 205 188 205"
        fill="none"
        stroke="white"
        strokeWidth="12"
        strokeLinecap="round"
      />
      <circle cx="258" cy="138" r="7" fill="#5eead4" />
    </svg>
  );
}

export function Hero({ photoUrl, photoAlt }: Props) {
  const withPhoto = Boolean(photoUrl);

  return (
    <section
      className={`relative min-h-[100svh] overflow-hidden text-white ${withPhoto ? "hero-photo" : "hero-glow"}`}
    >
      {withPhoto ? (
        <HeroPhotoStage photoUrl={photoUrl!} />
      ) : (
        <>
          <div className="futuristic-grid absolute inset-0" aria-hidden />
          <div
            className="exercise-pattern absolute inset-0 opacity-40"
            aria-hidden
          />
          <div className="hero-scan" aria-hidden />
          <div className="hero-vignette" aria-hidden />
          <div
            className="animate-pulse-soft pointer-events-none absolute left-[-10%] top-[18%] h-64 w-64 rounded-full bg-signal/10 blur-3xl sm:h-80 sm:w-80"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute right-[-5%] top-[10%] h-72 w-72 rounded-full bg-rebecca/35 blur-3xl sm:h-[26rem] sm:w-[26rem]"
            aria-hidden
          />
        </>
      )}

      <div className="relative container-narrow flex min-h-[100svh] flex-col justify-end px-4 pb-28 pt-24 sm:justify-center sm:px-8 sm:pb-32 sm:pt-16 lg:px-12">
        <div
          className={`relative z-10 max-w-[21rem] sm:max-w-xl lg:max-w-[32rem] ${withPhoto ? "hero-copy" : "animate-fade-up"}`}
        >
          <div className={withPhoto ? "hero-copy-in" : undefined}>
            <Logo
              light
              size="lg"
              className="mb-8 drop-shadow-[0_18px_50px_rgba(0,0,0,0.5)] sm:mb-14 [&>svg]:h-[3.4rem] [&>svg]:w-[3.4rem] sm:[&>svg]:h-[5.5rem] sm:[&>svg]:w-[5.5rem]"
            />
          </div>

          <div
            className={`mb-6 sm:mb-9 ${withPhoto ? "hero-accent-line hero-copy-in hero-copy-in-d1" : "h-px w-14 bg-gradient-to-r from-lilac to-transparent sm:hidden"}`}
            aria-hidden
          />

          <h1
            className={`font-display text-[2.6rem] leading-[1.02] tracking-[-0.052em] sm:text-5xl lg:text-[4.35rem] lg:leading-[1.0] ${withPhoto ? "hero-copy-in hero-copy-in-d2 hero-title" : ""}`}
          >
            Move with precision.
            <span className="mt-2.5 block font-normal text-lilac/90 sm:mt-2">
              Recover with purpose.
            </span>
          </h1>

          <p
            className={`mt-5 max-w-[19.5rem] text-[1.02rem] leading-[1.65] text-white/68 sm:mt-7 sm:max-w-md sm:text-[1.125rem] ${withPhoto ? "hero-copy-in hero-copy-in-d3" : "animate-fade-up-delay"}`}
          >
            {clinic.tagline} {clinic.heroSupport}
          </p>

          <div
            className={`mt-9 sm:mt-12 ${withPhoto ? "hero-copy-in hero-copy-in-d4" : "animate-fade-up-delay-2"}`}
          >
            <div className="mobile-hero-cta flex w-full flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3.5">
              <Button
                href="/book"
                variant="light"
                className="tap-smooth w-full border border-white/20 sm:w-auto sm:min-w-[12rem]"
              >
                {clinic.bookCta}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Button>
              <div className="hidden sm:contents">
                <WhatsAppButton
                  variant="ghost"
                  className="tap-smooth border border-white/18 text-white/90 hover:bg-white/10 sm:w-auto"
                />
              </div>
            </div>
          </div>
        </div>

        {!withPhoto ? (
          <div
            className="pointer-events-none absolute inset-y-[10%] right-[-8%] hidden w-[48%] max-w-[540px] lg:block"
            aria-hidden
          >
            <div className="relative mx-auto aspect-square w-full">
              <div className="animate-orbit absolute inset-[8%] rounded-full border border-dashed border-white/15" />
              <div className="animate-orbit-rev absolute inset-[18%] rounded-full border border-signal/25" />
              <div className="glass-panel absolute inset-[22%] flex items-center justify-center rounded-full">
                <OrbitFigure className="h-[72%] w-[72%] text-lilac" />
              </div>
            </div>
          </div>
        ) : (
          <span className="sr-only">{photoAlt ?? "Clinic care"}</span>
        )}
      </div>
    </section>
  );
}
