import Link from "next/link";
import { Clock3, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { clinic } from "@/lib/clinic";
import { whatsappUrl } from "@/lib/whatsapp";

const explore = [
  ["/about", "About"],
  ["/services", "Services"],
  ["/doctors", "Doctors"],
  ["/book", "Book"],
  ["/contact", "Contact"],
  ["/login", "Login"],
] as const;

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-plum text-lilac-soft">
      <div className="futuristic-grid absolute inset-0 opacity-40" aria-hidden />
      <div
        className="exercise-pattern absolute inset-0 opacity-20"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -left-24 top-0 h-72 w-72 rounded-full bg-signal/10 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-16 bottom-0 h-80 w-80 rounded-full bg-rebecca/30 blur-3xl"
        aria-hidden
      />

      <div className="relative container-narrow px-4 pb-10 pt-12 sm:px-8 sm:pb-14 sm:pt-16 lg:px-12">
        <div className="grid gap-10 sm:gap-12 lg:grid-cols-[1.4fr_0.9fr_1.1fr] lg:gap-14">
          <div>
            <Logo light showWordmark size="md" />
            <p className="mt-5 max-w-sm text-[0.95rem] leading-relaxed text-lilac/90 sm:text-sm">
              {clinic.tagline} Precise assessment, honest timelines, and care
              that fits your life—clinic or home.
            </p>
            <div className="mt-6 hidden flex-col gap-3 sm:flex sm:flex-row sm:flex-wrap sm:items-center">
              <WhatsAppButton
                variant="light"
                label="Chat on WhatsApp"
                className="sm:w-auto"
              />
              <Link
                href="/book"
                className="tap-smooth inline-flex min-h-11 items-center justify-center rounded-full border border-white/20 bg-white/5 px-6 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                {clinic.bookCta}
              </Link>
            </div>
          </div>

          <div>
            <h3 className="font-mono text-[0.65rem] uppercase tracking-[0.24em] text-signal">
              Explore
            </h3>
            <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:block sm:space-y-3 sm:gap-0">
              {explore.map(([href, label]) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="tap-smooth text-lilac/90 transition hover:text-white"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-mono text-[0.65rem] uppercase tracking-[0.24em] text-signal">
              Visit & reach us
            </h3>
            <ul className="mt-5 space-y-4 text-sm text-lilac/90">
              <li className="flex gap-3">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-signal"
                  aria-hidden
                />
                <span>
                  {clinic.areaLabel} {clinic.address}
                  <br />
                  {clinic.city}
                </span>
              </li>
              <li className="flex gap-3">
                <WhatsAppIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#25D366]" />
                <a
                  href={whatsappUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tap-smooth transition hover:text-white"
                >
                  WhatsApp {clinic.phoneDisplay}
                </a>
              </li>
              <li className="flex gap-3">
                <Phone
                  className="mt-0.5 h-4 w-4 shrink-0 text-signal"
                  aria-hidden
                />
                <a
                  href={`tel:+${clinic.whatsapp}`}
                  className="tap-smooth transition hover:text-white"
                >
                  Call {clinic.phoneDisplay}
                </a>
              </li>
              <li className="flex gap-3">
                <Mail
                  className="mt-0.5 h-4 w-4 shrink-0 text-signal"
                  aria-hidden
                />
                <a
                  href={`mailto:${clinic.email}`}
                  className="tap-smooth break-all transition hover:text-white"
                >
                  {clinic.email}
                </a>
              </li>
            </ul>

            <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-signal">
                <Clock3 className="h-4 w-4" aria-hidden />
                <p className="font-mono text-[0.65rem] uppercase tracking-[0.2em]">
                  {clinic.hoursLabel}
                </p>
              </div>
              <ul className="mt-3 space-y-1.5 text-sm text-lilac/85">
                {clinic.hours.map((h) => (
                  <li key={h.day} className="flex flex-wrap gap-x-2">
                    <span className="text-white/90">{h.day}</span>
                    <span className="text-white/35">·</span>
                    <span>{h.time}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="relative border-t border-white/10 bg-black/20 px-4 py-5 sm:px-8 lg:px-12">
        <div className="container-narrow flex flex-col items-center justify-between gap-3 text-center text-xs tracking-wide text-lilac/55 sm:flex-row sm:text-left">
          <p>© 2026 {clinic.name}</p>
          <a
            href={whatsappUrl("Hi Avance Physiotherapy, I’d like to enquire.")}
            target="_blank"
            rel="noopener noreferrer"
            className="tap-smooth inline-flex items-center gap-2 text-lilac/80 transition hover:text-white"
          >
            <WhatsAppIcon className="h-3.5 w-3.5 text-[#25D366]" />
            Message us anytime
          </a>
        </div>
      </div>
    </footer>
  );
}
