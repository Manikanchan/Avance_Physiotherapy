"use client";

import { useEffect, useState } from "react";
import type { AppointmentRow } from "@/lib/appointments";

export function DoctorSchedule() {
  const [rows, setRows] = useState<AppointmentRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/appointments")
      .then((r) => r.json())
      .then((data) => {
        const list = (data.appointments ?? []) as AppointmentRow[];
        setRows(
          list.filter(
            (a) =>
              a.status === "pending" ||
              a.status === "confirmed" ||
              a.status === "completed",
          ),
        );
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="rounded-3xl border border-lilac/40 bg-surface p-6">
      <h2 className="font-display text-2xl text-ink">Your schedule</h2>
      <p className="mt-1 text-sm text-muted">
        Live appointments from Supabase (all active doctors for now).
      </p>
      {loading ? (
        <p className="mt-6 text-sm text-muted">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="mt-6 text-sm text-muted">No appointments yet.</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {rows.map((a) => (
            <li
              key={a.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-lilac/30 bg-mist px-4 py-3 text-sm"
            >
              <div>
                <p className="font-semibold text-ink">
                  {a.date} · {a.time} — {a.patientName}
                </p>
                <p className="text-muted">
                  {a.serviceName} · {a.doctorName}
                </p>
              </div>
              <span className="rounded-full bg-lilac-soft px-2 py-0.5 text-xs font-semibold capitalize text-plum">
                {a.status.replace("_", " ")}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
