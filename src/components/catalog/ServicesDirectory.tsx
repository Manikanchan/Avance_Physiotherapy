"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { formatInr } from "@/lib/utils";
import type { Service } from "@/types/database";

type Props = {
  initialServices?: Service[];
};

export function ServicesDirectory({ initialServices }: Props) {
  const [services, setServices] = useState<Service[]>(initialServices ?? []);

  useEffect(() => {
    if (initialServices?.length) {
      setServices(initialServices);
      return;
    }
    fetch("/api/catalog")
      .then((r) => r.json())
      .then((data) => setServices(data.services ?? []));
  }, [initialServices]);

  if (!services.length) {
    return (
      <p className="text-sm text-muted">Loading services…</p>
    );
  }

  return (
    <ul className="divide-y divide-lilac/40 border-y border-lilac/40">
      {services.map((service) => (
        <li key={service.id}>
          <div className="flex flex-col gap-4 py-7 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:py-8">
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-3">
                <h2 className="font-display text-2xl tracking-tight text-ink sm:text-3xl">
                  {service.name}
                </h2>
                <span className="text-sm text-muted">{service.durationMin} min</span>
              </div>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
                {service.description}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-4">
              <span className="font-semibold text-ink">
                {formatInr(service.priceInr)}
              </span>
              <Button href={`/book?service=${service.id}`}>Book</Button>
            </div>
          </div>
        </li>
      ))}
      <li className="py-8">
        <Link
          href="/book"
          className="text-sm font-semibold text-rebecca hover:underline"
        >
          Or book without choosing a service →
        </Link>
      </li>
    </ul>
  );
}
