import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { clinic } from "@/lib/clinic";
import { formatInr } from "@/lib/utils";
import type { Service } from "@/types/database";

type Props = {
  services: Service[];
};

export function HomeServices({ services }: Props) {
  const list = services.slice(0, 5);

  return (
    <section className="section-pad">
      <div className="container-narrow">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">
              <span className="signal-dot" aria-hidden />
              Services
            </p>
            <h2 className="display-title mt-4 max-w-2xl text-3xl sm:text-4xl">
              {clinic.servicesHeadline}
            </h2>
            {clinic.servicesBlurb ? (
              <p className="mt-3 max-w-xl text-muted">{clinic.servicesBlurb}</p>
            ) : null}
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-1 font-mono text-xs uppercase tracking-[0.18em] text-rebecca transition hover:gap-2"
          >
            View all
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>

        <ul className="scroll-cascade mt-8 space-y-3 md:mt-12 md:space-y-0 md:divide-y md:divide-lilac/35 md:border-y md:border-lilac/35">
          {list.map((service) => (
            <li key={service.id} className="md:contents">
              <Link
                href={`/book?service=${service.id}`}
                className="tap-smooth group mobile-surface flex flex-col gap-2.5 px-4 py-4 transition active:scale-[0.99] md:flex-row md:items-center md:justify-between md:gap-8 md:rounded-none md:border-0 md:bg-transparent md:p-0 md:py-7 md:shadow-none md:backdrop-blur-none md:active:scale-100"
              >
                <div className="min-w-0">
                  <h3 className="font-display text-[1.18rem] tracking-tight text-ink transition group-hover:text-rebecca md:text-2xl">
                    {service.name}
                  </h3>
                  <p className="mt-1.5 max-w-2xl text-[0.9rem] leading-relaxed text-muted md:mt-2 md:text-sm">
                    {service.description}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3 md:gap-4">
                  <span className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted md:text-xs">
                    {service.durationMin} min
                  </span>
                  {service.priceInr > 0 ? (
                    <span className="rounded-full bg-lilac-soft/80 px-2.5 py-1 text-sm font-semibold text-ink md:bg-transparent md:px-0 md:py-0">
                      {formatInr(service.priceInr)}
                    </span>
                  ) : null}
                </div>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-9 flex flex-col gap-3 sm:mt-12 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
          <div className="hidden sm:contents">
            <Button href="/book" className="sm:w-auto">
              {clinic.bookCta}
            </Button>
          </div>
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted sm:text-xs">
            {clinic.serviceModeLabel}
          </p>
        </div>
      </div>
    </section>
  );
}
