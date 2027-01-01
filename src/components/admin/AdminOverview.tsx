"use client";

import { useEffect, useState } from "react";
import { clinic } from "@/lib/clinic";

export function AdminOverview() {
  const [doctors, setDoctors] = useState(0);
  const [services, setServices] = useState(0);
  const [pending, setPending] = useState(0);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    Promise.all([
      fetch("/api/doctors").then((r) => r.json()),
      fetch("/api/catalog").then((r) => r.json()),
      fetch("/api/appointments").then((r) => r.json()),
    ]).then(([docs, catalog, appts]) => {
      setDoctors(
        (docs.doctors ?? []).filter((d: { active?: boolean }) => d.active).length,
      );
      setServices((catalog.services ?? []).length);
      const list = appts.appointments ?? [];
      setTotal(list.length);
      setPending(
        list.filter((a: { status: string }) => a.status === "pending").length,
      );
    });
  }, []);

  return (
    <div className="grid gap-6 md:grid-cols-3">
      {[
        { label: "Active doctors", value: doctors },
        { label: "Services", value: services },
        { label: "Pending bookings", value: pending },
        { label: "All appointments", value: total },
      ].map((stat) => (
        <div
          key={stat.label}
          className="rounded-3xl border border-lilac/40 bg-surface p-6"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            {stat.label}
          </p>
          <p className="mt-3 font-display text-4xl text-ink">{stat.value}</p>
        </div>
      ))}
      <div className="rounded-3xl border border-lilac/40 bg-plum p-6 text-white md:col-span-3">
        <h2 className="font-display text-2xl">Clinic settings</h2>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-lilac">Name</dt>
            <dd>{clinic.name}</dd>
          </div>
          <div>
            <dt className="text-lilac">Primary doctor</dt>
            <dd>{clinic.doctorPrimary}</dd>
          </div>
          <div>
            <dt className="text-lilac">Email</dt>
            <dd>{clinic.email}</dd>
          </div>
          <div>
            <dt className="text-lilac">WhatsApp</dt>
            <dd>{clinic.whatsapp}</dd>
          </div>
        </dl>
        <p className="mt-6 text-xs text-lilac/80">
          Stats are live from Supabase. Add doctors under the Doctors tab.
        </p>
      </div>
    </div>
  );
}
