import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { Button } from "@/components/ui/Button";
import { clinic } from "@/lib/clinic";
import { whatsappUrl } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <div>
      <PageHero
        eyebrow="Contact"
        title="Reach the Avance team"
        description="Prefer WhatsApp for quick questions. Use email for reports. Booking online is fastest for new appointments."
      />

      <div className="section-pad">
        <div className="container-narrow grid gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="fx-panel p-6 sm:p-8">
            <ul className="space-y-5 text-sm text-ink sm:text-base">
              <li className="flex gap-3 border-b border-lilac/35 pb-5">
                <MapPin className="mt-0.5 h-5 w-5 text-rebecca" aria-hidden />
                <span>
                  {clinic.address}
                  <br />
                  {clinic.city}
                  <br />
                  <a
                    href={`https://www.google.com/maps/place/?q=place_id:${clinic.googlePlaceId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block text-sm font-medium text-rebecca hover:underline"
                  >
                    Open in Google Maps
                  </a>
                </span>
              </li>
              <li className="flex gap-3 border-b border-lilac/35 pb-5">
                <WhatsAppIcon className="mt-0.5 h-5 w-5 text-[#25D366]" />
                <a
                  href={whatsappUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-ink transition hover:text-rebecca"
                >
                  WhatsApp {clinic.phoneDisplay}
                </a>
              </li>
              <li className="flex gap-3 border-b border-lilac/35 pb-5">
                <Phone className="mt-0.5 h-5 w-5 text-rebecca" aria-hidden />
                <a
                  href={`tel:+${clinic.whatsapp}`}
                  className="transition hover:text-rebecca"
                >
                  Call {clinic.phoneDisplay}
                </a>
              </li>
              <li className="flex gap-3 pb-1">
                <Mail className="mt-0.5 h-5 w-5 text-rebecca" aria-hidden />
                <a
                  href={`mailto:${clinic.email}`}
                  className="transition hover:text-rebecca"
                >
                  {clinic.email}
                </a>
              </li>
            </ul>
            <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
              <WhatsAppButton className="w-full sm:w-auto" />
              <Button
                href="/book"
                variant="primary"
                className="w-full sm:w-auto"
              >
                {clinic.bookCta}
              </Button>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[1.75rem] bg-plum p-8 text-white sm:rounded-[2rem] sm:p-10">
            <div className="futuristic-grid absolute inset-0 opacity-70" aria-hidden />
            <div
              className="exercise-pattern absolute inset-0 opacity-30"
              aria-hidden
            />
            <div className="relative">
              <p className="inline-flex items-center gap-2 font-mono text-[0.65rem] uppercase tracking-[0.24em] text-signal">
                <span className="signal-dot" aria-hidden />
                Hours
              </p>
              <h2 className="mt-3 font-display text-2xl tracking-tight sm:text-3xl">
                Clinic schedule
              </h2>
              <ul className="mt-6 space-y-4 text-lilac">
                {clinic.hours.map((h) => (
                  <li
                    key={h.day}
                    className="flex justify-between gap-4 border-b border-white/10 pb-3 text-sm"
                  >
                    <span className="text-white">{h.day}</span>
                    <span>{h.time}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-sm text-lilac/80">
                All times are Indian Standard Time (IST). Visits are by
                confirmed appointment.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
