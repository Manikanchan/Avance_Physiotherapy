import { Button } from "@/components/ui/Button";
import { clinic } from "@/lib/clinic";
import type { Doctor } from "@/types/database";

type Props = {
  doctor: Doctor;
};

export function ClinicianSpotlight({ doctor }: Props) {
  return (
    <section className="relative overflow-hidden bg-plum text-white">
      <div className="futuristic-grid absolute inset-0 opacity-70" aria-hidden />
      <div
        className="pointer-events-none absolute right-[-10%] top-[-20%] h-[28rem] w-[28rem] rounded-full bg-signal/10 blur-3xl"
        aria-hidden
      />
      <div className="relative section-pad">
        <div className="container-narrow grid items-center gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-16">
          <div className="relative min-h-[18rem] overflow-hidden rounded-[1.5rem] sm:min-h-[28rem] sm:rounded-[1.75rem]">
            {doctor.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={doctor.photoUrl}
                alt={doctor.name}
                className="absolute inset-0 h-full w-full object-cover object-[center_20%]"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-br from-rebecca/40 to-plum p-7 sm:p-10">
                <div
                  className="exercise-pattern absolute inset-0 opacity-40"
                  aria-hidden
                />
                <p className="relative font-display text-5xl tracking-tight opacity-95 sm:text-7xl">
                  AP
                </p>
                <p className="relative mt-2 text-sm text-lilac">
                  Avance Physiotherapy
                </p>
              </div>
            )}
            <div
              className="absolute inset-0 bg-gradient-to-t from-plum/80 via-transparent to-transparent"
              aria-hidden
            />
          </div>

          <div>
            <p className="inline-flex items-center gap-2 font-mono text-[0.65rem] uppercase tracking-[0.28em] text-signal">
              <span className="signal-dot" aria-hidden />
              Lead clinician
            </p>
            <h2 className="mt-3 font-display text-[2rem] tracking-[-0.04em] sm:mt-4 sm:text-5xl">
              {doctor.name}
            </h2>
            <p className="mt-1.5 text-lilac/85 sm:mt-2">{doctor.title}</p>
            <p className="mt-4 max-w-xl text-[0.95rem] leading-relaxed text-lilac/90 sm:mt-6 sm:text-base">
              {doctor.bio ||
                `${doctor.name} leads care at ${clinic.name} with precise assessment and clear recovery plans.`}
            </p>
            {doctor.specialties?.length ? (
              <ul className="mt-5 flex flex-wrap gap-2 sm:mt-6">
                {doctor.specialties.map((s) => (
                  <li
                    key={s}
                    className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[0.65rem] uppercase tracking-[0.14em] text-lilac"
                  >
                    {s}
                  </li>
                ))}
              </ul>
            ) : null}
            <div className="mt-8 flex w-full flex-col gap-2.5 sm:mt-10 sm:w-auto sm:flex-row sm:flex-wrap sm:gap-3">
              <div className="hidden sm:contents">
                <Button
                  href={`/book?doctor=${doctor.id}`}
                  variant="light"
                  className="sm:w-auto"
                >
                  Book with {doctor.name}
                </Button>
              </div>
              <Button
                href="/doctors"
                variant="ghost"
                className="w-full border border-white/20 text-white hover:bg-white/10 sm:w-auto"
              >
                Meet the team
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
