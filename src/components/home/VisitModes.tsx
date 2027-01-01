import { Clock3, MapPin, Sparkles } from "lucide-react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { clinic } from "@/lib/clinic";
import { whatsappUrl } from "@/lib/whatsapp";

export function VisitModes() {
  const modes =
    clinic.serviceMode === "both"
      ? [
          {
            icon: MapPin,
            title: "Clinic visits",
            body: `${clinic.address}, ${clinic.city}`,
          },
          {
            icon: Sparkles,
            title: "Home physiotherapy",
            body: "We come to you across Bommanahalli, BTM, and nearby Bengaluru.",
          },
        ]
      : clinic.serviceMode === "home"
        ? [
            {
              icon: Sparkles,
              title: "Home physiotherapy",
              body: "Therapy at your address—assessment, treatment, and clear follow-up.",
            },
          ]
        : [
            {
              icon: MapPin,
              title: "Clinic visits",
              body: `${clinic.address}, ${clinic.city}`,
            },
          ];

  return (
    <section className="relative overflow-hidden border-t border-lilac/25">
      <div className="absolute inset-0 bg-gradient-to-br from-lilac-soft/80 via-mist to-white" />
      <div className="futuristic-grid absolute inset-0 opacity-35" aria-hidden />
      <div className="relative section-pad">
        <div className="container-narrow">
          <p className="eyebrow">
            <span className="signal-dot" aria-hidden />
            Visit options
          </p>
          <h2 className="display-title mt-4 max-w-2xl text-3xl sm:text-4xl">
            Care where you need it
          </h2>

          <div className="mt-8 grid gap-7 sm:mt-10 sm:gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:gap-14">
            <ul className="scroll-cascade space-y-6 sm:space-y-8">
              {modes.map((mode) => (
                <li key={mode.title} className="flex gap-3.5 sm:gap-4">
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/85 text-rebecca shadow-[0_0_0_1px_rgba(107,47,181,0.12)]">
                    <mode.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-display text-[1.35rem] tracking-tight text-ink sm:text-2xl">
                      {mode.title}
                    </h3>
                    <p className="mt-1.5 max-w-lg text-[0.92rem] leading-relaxed text-muted sm:mt-2 sm:text-sm">
                      {mode.body}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="rounded-[1.5rem] border border-lilac/40 bg-white/75 p-6 backdrop-blur-md sm:rounded-[1.75rem] sm:p-8">
              <div className="flex items-center gap-2 text-rebecca">
                <Clock3 className="h-5 w-5" aria-hidden />
                <p className="font-mono text-[0.65rem] uppercase tracking-[0.22em]">
                  {clinic.hoursLabel}
                </p>
              </div>
              <ul className="mt-4 space-y-3 sm:mt-5">
                {clinic.hours.map((row) => (
                  <li key={row.day}>
                    <p className="font-display text-lg text-ink sm:text-xl">
                      {row.day}
                    </p>
                    <p className="mt-1 text-sm text-muted">{row.time}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-5 space-y-2 text-[0.9rem] leading-relaxed text-muted sm:mt-6 sm:text-sm">
                <a
                  href={whatsappUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tap-smooth inline-flex items-center gap-2 font-medium text-ink transition hover:text-rebecca"
                >
                  <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
                  WhatsApp {clinic.phoneDisplay}
                </a>
                <p>
                  <a
                    href={`mailto:${clinic.email}`}
                    className="transition hover:text-rebecca"
                  >
                    {clinic.email}
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
