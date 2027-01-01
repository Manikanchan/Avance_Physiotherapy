"use client";

import { useEffect, useState } from "react";
import type { AppointmentRow } from "@/lib/appointments";

type VisitNoteRow = {
  id: string;
  appointmentId: string | null;
  authorName: string;
  summary: string;
  appointmentLabel: string | null;
  createdAt: string;
};

function formatWhen(iso: string) {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function PatientHistory() {
  const [rows, setRows] = useState<AppointmentRow[]>([]);
  const [notes, setNotes] = useState<VisitNoteRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [hint, setHint] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [apptRes, notesRes] = await Promise.all([
          fetch("/api/appointments"),
          fetch("/api/visit-notes"),
        ]);
        const apptData = await apptRes.json();
        const notesData = await notesRes.json();

        let list = (apptData.appointments ?? []) as AppointmentRow[];
        list = list
          .filter((a) => a.status === "completed" || a.status === "cancelled")
          .sort((a, b) => b.startsAt.localeCompare(a.startsAt));
        setRows(list);

        if (!apptRes.ok && apptRes.status === 401) {
          setHint("Sign in to see your history and doctor reviews.");
        }

        setNotes((notesData.notes ?? []) as VisitNoteRow[]);
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-lilac/40 bg-surface p-6">
        <h2 className="font-display text-2xl text-ink">Doctor reviews</h2>
        <p className="mt-2 text-sm text-muted">
          Clinical notes your physiotherapist wrote for you after visits.
        </p>
        {loading ? (
          <p className="mt-6 text-sm text-muted">Loading…</p>
        ) : notes.length === 0 ? (
          <p className="mt-6 text-sm text-muted">
            No doctor reviews yet. After your clinician saves a review, it
            appears here.
          </p>
        ) : (
          <ul className="mt-6 space-y-4">
            {notes.map((note) => (
              <li
                key={note.id}
                className="rounded-2xl border border-lilac/30 bg-mist p-4 text-sm"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-rebecca">
                    {formatWhen(note.createdAt)}
                  </p>
                  <p className="text-xs text-muted">By {note.authorName}</p>
                </div>
                {note.appointmentLabel ? (
                  <p className="mt-1 text-xs text-muted">
                    {note.appointmentLabel}
                  </p>
                ) : null}
                <p className="mt-2 whitespace-pre-wrap leading-relaxed text-ink">
                  {note.summary}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-3xl border border-lilac/40 bg-surface p-6">
        <h2 className="font-display text-2xl text-ink">Visit history</h2>
        <p className="mt-2 text-sm text-muted">
          Completed and cancelled visits from your clinic record.
        </p>
        {hint ? <p className="mt-2 text-xs text-muted">{hint}</p> : null}
        {loading ? (
          <p className="mt-6 text-sm text-muted">Loading…</p>
        ) : rows.length === 0 ? (
          <p className="mt-6 text-sm text-muted">
            No completed visits yet. After staff marks a visit complete, it
            appears here.
          </p>
        ) : (
          <ol className="mt-8 space-y-6 border-l border-lilac/50 pl-6">
            {rows.map((visit) => {
              const linked = notes.filter((n) => n.appointmentId === visit.id);
              return (
                <li key={visit.id} className="relative">
                  <span className="absolute -left-[1.91rem] top-1 h-3 w-3 rounded-full bg-rebecca" />
                  <p className="text-xs font-semibold uppercase tracking-wide text-rebecca">
                    {visit.date} · {visit.time}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-ink">
                    {visit.serviceName} with {visit.doctorName} —{" "}
                    <span className="capitalize">
                      {visit.status.replace("_", " ")}
                    </span>
                    {visit.notes ? `. ${visit.notes}` : ""}
                  </p>
                  {linked.length > 0 ? (
                    <ul className="mt-3 space-y-2">
                      {linked.map((n) => (
                        <li
                          key={n.id}
                          className="rounded-xl border border-lilac/25 bg-lilac-soft/50 px-3 py-2 text-sm text-ink"
                        >
                          <p className="text-xs font-semibold text-plum">
                            Doctor review · {n.authorName}
                          </p>
                          <p className="mt-1 whitespace-pre-wrap leading-relaxed">
                            {n.summary}
                          </p>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}
