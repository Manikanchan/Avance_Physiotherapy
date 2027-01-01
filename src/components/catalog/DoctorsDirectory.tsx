"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { Doctor } from "@/types/database";

type Props = {
  initialDoctors?: Doctor[];
};

export function DoctorsDirectory({ initialDoctors }: Props) {
  const [doctors, setDoctors] = useState<Doctor[]>(initialDoctors ?? []);

  useEffect(() => {
    if (initialDoctors?.length) {
      setDoctors(initialDoctors);
      return;
    }
    fetch("/api/catalog")
      .then((r) => r.json())
      .then((data) => setDoctors(data.doctors ?? []));
  }, [initialDoctors]);

  if (!doctors.length) {
    return <p className="text-sm text-muted">Loading clinicians…</p>;
  }

  return (
    <div className="space-y-10">
      {doctors.map((doctor) => (
        <article
          key={doctor.id}
          className="grid gap-8 border-b border-lilac/40 pb-10 last:border-b-0 lg:grid-cols-[1fr_1.2fr] lg:gap-14"
        >
          <div className="fx-frame relative min-h-[20.8rem] overflow-hidden rounded-[1.75rem] border border-signal/20 bg-plum text-white shadow-[0_0_40px_rgba(94,234,212,0.08)] sm:min-h-[25.6rem]">
            <span className="hud-corner hud-tl z-[1]" aria-hidden />
            <span className="hud-corner hud-tr z-[1]" aria-hidden />
            <span className="hud-corner hud-bl z-[1]" aria-hidden />
            <span className="hud-corner hud-br z-[1]" aria-hidden />
            {doctor.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={doctor.photoUrl}
                alt={doctor.name}
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : (
              <>
                <div className="futuristic-grid absolute inset-0 opacity-60" aria-hidden />
                <div
                  className="exercise-pattern absolute inset-0 opacity-45"
                  aria-hidden
                />
                <div className="relative flex h-full min-h-[20.8rem] flex-col justify-end p-8 sm:min-h-[25.6rem] sm:p-10">
                  <p className="font-display text-6xl tracking-tight opacity-95">
                    AP
                  </p>
                  <p className="mt-2 text-sm text-lilac">Avance Physiotherapy</p>
                </div>
              </>
            )}
          </div>
          <div className="flex flex-col justify-center">
            <h2 className="font-display text-3xl tracking-tight text-ink sm:text-4xl">
              {doctor.name}
            </h2>
            <p className="mt-2 text-muted">{doctor.title}</p>
            <p className="mt-5 max-w-xl leading-relaxed text-muted">
              {doctor.bio}
            </p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {doctor.specialties.map((s) => (
                <li
                  key={s}
                  className="rounded-full bg-lilac-soft px-3 py-1 text-xs font-semibold text-plum"
                >
                  {s}
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Button href={`/book?doctor=${doctor.id}`}>
                Book with {doctor.name}
              </Button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
