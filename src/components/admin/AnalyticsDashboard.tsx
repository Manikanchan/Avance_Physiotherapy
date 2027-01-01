"use client";

import { useEffect, useMemo, useState } from "react";
import { demoAppointments } from "@/lib/demo-data";
import { doctorsSeed, servicesSeed } from "@/lib/clinic";
import { STORE_KEYS, type PaymentRecord } from "@/lib/local-store";
import { formatInr } from "@/lib/utils";

export function AnalyticsDashboard() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [localCount, setLocalCount] = useState(0);

  useEffect(() => {
    try {
      setPayments(JSON.parse(localStorage.getItem(STORE_KEYS.payments) || "[]"));
      const bookings = JSON.parse(localStorage.getItem(STORE_KEYS.bookings) || "[]");
      setLocalCount(Array.isArray(bookings) ? bookings.length : 0);
    } catch {
      setPayments([]);
    }
  }, []);

  const appts = demoAppointments;
  const total = appts.length + localCount;
  const completed = appts.filter((a) => a.status === "completed").length;
  const pending = appts.filter((a) => a.status === "pending").length;
  const confirmed = appts.filter((a) => a.status === "confirmed").length;
  const cancelled = appts.filter((a) => a.status === "cancelled").length;
  const noShow = appts.filter((a) => a.status === "no_show").length;

  const revenue = payments
    .filter((p) => p.status === "paid")
    .reduce((sum, p) => sum + p.amountInr, 0);

  const byService = useMemo(() => {
    const map = new Map<string, number>();
    for (const a of appts) {
      map.set(a.serviceId, (map.get(a.serviceId) ?? 0) + 1);
    }
    return [...map.entries()]
      .map(([id, count]) => ({
        name: servicesSeed.find((s) => s.id === id)?.name ?? id,
        count,
      }))
      .sort((a, b) => b.count - a.count);
  }, [appts]);

  const byDoctor = useMemo(() => {
    const map = new Map<string, number>();
    for (const a of appts) {
      map.set(a.doctorId, (map.get(a.doctorId) ?? 0) + 1);
    }
    return [...map.entries()].map(([id, count]) => ({
      name: doctorsSeed.find((d) => d.id === id)?.name ?? id,
      count,
    }));
  }, [appts]);

  const maxService = Math.max(1, ...byService.map((s) => s.count));

  return (
    <div className="grid gap-6">
      <section className="rounded-3xl border border-lilac/40 bg-surface p-6">
        <h2 className="font-display text-2xl text-ink">Analytics</h2>
        <p className="mt-1 text-sm text-muted">
          Free in-house metrics — no paid analytics tools.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Bookings", value: total },
            { label: "Completed", value: completed },
            { label: "Pending", value: pending },
            { label: "Confirmed", value: confirmed },
            { label: "Cancelled", value: cancelled },
            { label: "No-shows", value: noShow },
            { label: "Local bookings", value: localCount },
            { label: "Revenue recorded", value: formatInr(revenue) },
          ].map((item) => (
            <div key={item.label} className="rounded-2xl bg-mist p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                {item.label}
              </p>
              <p className="mt-2 font-display text-3xl text-ink">{item.value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-lilac/40 bg-surface p-6">
          <h3 className="font-display text-xl text-ink">Popular services</h3>
          <ul className="mt-5 space-y-3">
            {byService.map((s) => (
              <li key={s.name}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="text-ink">{s.name}</span>
                  <span className="text-muted">{s.count}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-mist">
                  <div
                    className="h-full rounded-full bg-rebecca"
                    style={{ width: `${(s.count / maxService) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-3xl border border-lilac/40 bg-surface p-6">
          <h3 className="font-display text-xl text-ink">Doctor utilization</h3>
          <ul className="mt-5 space-y-3 text-sm">
            {byDoctor.map((d) => (
              <li
                key={d.name}
                className="flex justify-between rounded-xl bg-mist px-3 py-2"
              >
                <span className="font-medium text-ink">{d.name}</span>
                <span className="text-muted">{d.count} visits</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-muted">
            Scales automatically when you add more doctors in Admin.
          </p>
        </div>
      </section>
    </div>
  );
}
