"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { AppointmentRow } from "@/lib/appointments";
import { cn } from "@/lib/utils";

const statusStyles: Record<string, string> = {
  pending: "bg-amber-100 text-amber-900",
  confirmed: "bg-emerald-100 text-emerald-900",
  completed: "bg-lilac-soft text-plum",
  cancelled: "bg-stone-200 text-stone-700",
  no_show: "bg-rose-100 text-rose-900",
};

type PatientGroup = {
  key: string;
  name: string;
  email: string;
  phone: string;
  visits: AppointmentRow[];
  lastVisit: string;
  completedCount: number;
};

function groupPatients(rows: AppointmentRow[]): PatientGroup[] {
  const map = new Map<string, PatientGroup>();

  for (const row of rows) {
    const key = (row.patientEmail || row.patientPhone || row.patientName)
      .trim()
      .toLowerCase();
    if (!key) continue;

    const existing = map.get(key);
    if (existing) {
      existing.visits.push(row);
      if (row.startsAt > existing.lastVisit) existing.lastVisit = row.startsAt;
      if (row.status === "completed") existing.completedCount += 1;
      if (!existing.email && row.patientEmail) existing.email = row.patientEmail;
      if (!existing.phone && row.patientPhone) existing.phone = row.patientPhone;
      if (row.patientName) existing.name = row.patientName;
    } else {
      map.set(key, {
        key,
        name: row.patientName || "Patient",
        email: row.patientEmail || "",
        phone: row.patientPhone || "",
        visits: [row],
        lastVisit: row.startsAt,
        completedCount: row.status === "completed" ? 1 : 0,
      });
    }
  }

  return [...map.values()]
    .map((g) => ({
      ...g,
      visits: [...g.visits].sort((a, b) => b.startsAt.localeCompare(a.startsAt)),
    }))
    .sort((a, b) => b.lastVisit.localeCompare(a.lastVisit));
}

type VisitNoteRow = {
  id: string;
  appointmentId: string | null;
  authorName: string;
  summary: string;
  patientEmail: string | null;
  createdAt: string;
};

export function PatientHistoryBoard() {
  const [rows, setRows] = useState<AppointmentRow[]>([]);
  const [notes, setNotes] = useState<VisitNoteRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (q: string) => {
    setLoading(true);
    setError(null);
    try {
      const url = q.trim()
        ? `/api/appointments?q=${encodeURIComponent(q.trim())}`
        : "/api/appointments";
      const [res, notesRes] = await Promise.all([
        fetch(url),
        fetch("/api/visit-notes"),
      ]);
      const data = await res.json();
      const notesData = await notesRes.json();
      if (!res.ok) {
        setError(data.error || "Could not load history");
        setRows([]);
        return;
      }
      setRows(data.appointments ?? []);
      setNotes((notesData.notes ?? []) as VisitNoteRow[]);
    } catch {
      setError("Could not load history. Try again.");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      void load(query);
    }, query ? 280 : 0);
    return () => clearTimeout(t);
  }, [query, load]);

  const patients = useMemo(() => groupPatients(rows), [rows]);

  useEffect(() => {
    if (!patients.length) {
      setSelectedKey(null);
      return;
    }
    if (!selectedKey || !patients.some((p) => p.key === selectedKey)) {
      setSelectedKey(patients[0].key);
    }
  }, [patients, selectedKey]);

  const selected = patients.find((p) => p.key === selectedKey) ?? null;

  const selectedNotes = useMemo(() => {
    if (!selected) return [];
    const email = selected.email.trim().toLowerCase();
    const visitIds = new Set(selected.visits.map((v) => v.id));
    return notes.filter(
      (n) =>
        (email && n.patientEmail?.toLowerCase() === email) ||
        (n.appointmentId && visitIds.has(n.appointmentId)),
    );
  }, [notes, selected]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl tracking-tight text-ink">
          Patient history
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Search by name, email, or phone. Open a patient to see their full visit
          timeline, doctor reviews, and status.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="block flex-1 text-sm">
          <span className="sr-only">Search patients</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, or phone"
            className="w-full rounded-xl border border-lilac/50 bg-white px-3 py-2.5 outline-none focus:border-rebecca"
          />
        </label>
        <p className="text-xs text-muted sm:shrink-0">
          {loading
            ? "Loading…"
            : `${patients.length} patient${patients.length === 1 ? "" : "s"}`}
        </p>
      </div>

      {error ? (
        <p className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-800">
          {error}
        </p>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,18rem)_1fr]">
        <aside className="rounded-2xl border border-lilac/35 bg-surface p-2">
          {loading && patients.length === 0 ? (
            <p className="px-3 py-6 text-sm text-muted">Loading patients…</p>
          ) : patients.length === 0 ? (
            <p className="px-3 py-6 text-sm text-muted">
              No patients found{query ? " for this search" : " yet"}.
            </p>
          ) : (
            <ul className="max-h-[70vh] space-y-1 overflow-y-auto">
              {patients.map((p) => (
                <li key={p.key}>
                  <button
                    type="button"
                    onClick={() => setSelectedKey(p.key)}
                    className={cn(
                      "w-full rounded-xl px-3 py-3 text-left transition",
                      selectedKey === p.key
                        ? "bg-rebecca text-white"
                        : "hover:bg-lilac-soft/70",
                    )}
                  >
                    <p className="truncate text-sm font-semibold">{p.name}</p>
                    <p
                      className={cn(
                        "mt-0.5 truncate text-xs",
                        selectedKey === p.key
                          ? "text-white/80"
                          : "text-muted",
                      )}
                    >
                      {p.visits.length} visit
                      {p.visits.length === 1 ? "" : "s"}
                      {p.completedCount
                        ? ` · ${p.completedCount} completed`
                        : ""}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>

        <section className="rounded-2xl border border-lilac/35 bg-surface p-5 sm:p-6">
          {!selected ? (
            <p className="text-sm text-muted">
              Select a patient to view their history.
            </p>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-lilac/30 pb-4">
                <div>
                  <h2 className="font-display text-2xl tracking-tight text-ink">
                    {selected.name}
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    {[selected.email, selected.phone].filter(Boolean).join(" · ") ||
                      "No contact on file"}
                  </p>
                </div>
                <div className="text-right text-xs text-muted">
                  <p>{selected.visits.length} total visits</p>
                  <p className="mt-0.5">{selected.completedCount} completed</p>
                </div>
              </div>

              {selectedNotes.length > 0 ? (
                <div className="mt-5 space-y-3 border-b border-lilac/30 pb-5">
                  <h3 className="text-sm font-semibold text-ink">
                    Doctor reviews
                  </h3>
                  {selectedNotes.map((n) => (
                    <div
                      key={n.id}
                      className="rounded-xl border border-lilac/30 bg-mist px-3 py-2.5 text-sm"
                    >
                      <p className="text-xs text-muted">
                        {n.authorName}
                        {n.createdAt
                          ? ` · ${new Intl.DateTimeFormat("en-IN", {
                              timeZone: "Asia/Kolkata",
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            }).format(new Date(n.createdAt))}`
                          : ""}
                      </p>
                      <p className="mt-1 whitespace-pre-wrap leading-relaxed text-ink">
                        {n.summary}
                      </p>
                    </div>
                  ))}
                </div>
              ) : null}

              <ol className="mt-6 space-y-5 border-l border-lilac/45 pl-5">
                {selected.visits.map((visit) => (
                  <li key={visit.id} className="relative">
                    <span className="absolute -left-[1.66rem] top-1.5 h-2.5 w-2.5 rounded-full bg-rebecca" />
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-semibold uppercase tracking-wide text-rebecca">
                        {visit.date} · {visit.time}
                      </p>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[0.65rem] font-semibold capitalize",
                          statusStyles[visit.status] ?? "bg-stone-100 text-stone-700",
                        )}
                      >
                        {visit.status.replace("_", " ")}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-ink">
                      {visit.serviceName}
                      <span className="font-normal text-muted">
                        {" "}
                        with {visit.doctorName}
                      </span>
                    </p>
                    {visit.notes ? (
                      <p className="mt-1 text-sm leading-relaxed text-muted">
                        {visit.notes}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ol>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
