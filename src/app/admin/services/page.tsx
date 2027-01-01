import { servicesSeed } from "@/lib/clinic";
import { formatInr } from "@/lib/utils";

export default function AdminServicesPage() {
  return (
    <section className="rounded-3xl border border-lilac/40 bg-surface p-6">
      <h2 className="font-display text-2xl text-ink">Services</h2>
      <p className="mt-1 text-sm text-muted">
        Edit duration and fees in Supabase (or this admin UI after connect).
      </p>
      <ul className="mt-6 divide-y divide-lilac/30">
        {servicesSeed.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
            <div>
              <p className="font-semibold text-ink">{s.name}</p>
              <p className="text-sm text-muted">
                {s.durationMin} min · {s.description}
              </p>
            </div>
            <p className="font-semibold text-ink">{formatInr(s.priceInr)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
