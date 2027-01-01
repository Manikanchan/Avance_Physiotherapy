import { House, MapPin, Megaphone } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { activeNotices, clinic } from "@/lib/clinic";

export function NoticeBoard() {
  const items = activeNotices();
  if (!items.length) return null;

  return (
    <section
      id="notice-board"
      className="section-pad bg-surface"
      aria-labelledby="notice-board-heading"
    >
      <div className="container-narrow">
        <div className="overflow-hidden rounded-[1.75rem] border border-rebecca/25 bg-mist sm:rounded-[2rem]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-lilac/40 bg-plum px-5 py-4 text-white sm:px-8">
            <div className="flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-lilac" aria-hidden />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-lilac">
                  Notice board
                </p>
                <h2
                  id="notice-board-heading"
                  className="font-display text-xl sm:text-2xl"
                >
                  Clinic announcements
                </h2>
              </div>
            </div>
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-lilac">
              Updated for patients
            </span>
          </div>

          <ul className="divide-y divide-lilac/40">
            {items.map((notice) => (
              <li key={notice.id} className="px-5 py-6 sm:px-8">
                <p
                  className={`text-xs font-semibold uppercase tracking-wide ${
                    notice.tone === "important" ? "text-rebecca" : "text-muted"
                  }`}
                >
                  {notice.title}
                </p>
                <p className="mt-2 max-w-3xl text-base leading-relaxed text-ink sm:text-lg">
                  {notice.body}
                </p>
              </li>
            ))}
          </ul>

          <div className="grid gap-4 border-t border-lilac/40 bg-surface/80 px-5 py-5 sm:grid-cols-2 sm:px-8">
            <div className="flex gap-3 text-sm text-muted">
              <House className="mt-0.5 h-5 w-5 shrink-0 text-rebecca" aria-hidden />
              <p>
                <span className="font-semibold text-ink">{clinic.hoursLabel}</span>
                <br />
                {clinic.hours.map((h) => `${h.day}: ${h.time}`).join(" · ")}
              </p>
            </div>
            <div className="flex gap-3 text-sm text-muted">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-rebecca" aria-hidden />
              <p>
                <span className="font-semibold text-ink">Service area</span>
                <br />
                {clinic.address}, {clinic.city}
              </p>
            </div>
          </div>

          {/* Book / WhatsApp live in the mobile dock — keep CTAs for tablet+ */}
          <div className="hidden gap-3 border-t border-lilac/40 px-5 py-5 sm:flex sm:flex-row sm:px-8">
            <Button href="/book" className="sm:w-auto">
              {clinic.bookCta}
            </Button>
            <WhatsAppButton className="sm:w-auto" />
          </div>
        </div>
      </div>
    </section>
  );
}
