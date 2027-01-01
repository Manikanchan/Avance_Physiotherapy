"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { AppointmentRow } from "@/lib/appointments";
import { cn } from "@/lib/utils";

type VisitNoteRow = {
  id: string;
  appointmentId: string | null;
  patientId: string | null;
  authorId: string | null;
  authorName: string;
  summary: string;
  patientEmail: string | null;
  patientName: string | null;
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
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 16);
  }
}

export function DoctorVisitNotes() {
  const [appointments, setAppointments] = useState<AppointmentRow[]>([]);
  const [notes, setNotes] = useState<VisitNoteRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [appointmentId, setAppointmentId] = useState("");
  const [summary, setSummary] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [apptRes, notesRes] = await Promise.all([
        fetch("/api/appointments"),
        fetch("/api/visit-notes"),
      ]);
      const apptData = await apptRes.json();
      const notesData = await notesRes.json();
      if (!apptRes.ok) {
        setError(apptData.error || "Could not load visits");
      } else {
        const list = (apptData.appointments ?? []) as AppointmentRow[];
        setAppointments(
          list.sort((a, b) => b.startsAt.localeCompare(a.startsAt)),
        );
      }
      if (!notesRes.ok) {
        setError(notesData.error || "Could not load reviews");
        setNotes([]);
      } else {
        setNotes((notesData.notes ?? []) as VisitNoteRow[]);
      }
    } catch {
      setError("Could not load reviews. Try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const selected = useMemo(
    () => appointments.find((a) => a.id === appointmentId) ?? null,
    [appointments, appointmentId],
  );

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(
      (n) =>
        (n.patientName ?? "").toLowerCase().includes(q) ||
        (n.patientEmail ?? "").toLowerCase().includes(q) ||
        n.summary.toLowerCase().includes(q),
    );
  }, [notes, query]);

  async function saveReview() {
    if (!appointmentId) {
      setMessage("Select a visit first.");
      return;
    }
    if (summary.trim().length < 8) {
      setMessage("Write a short clinical review for the patient.");
      return;
    }

    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const res = await fetch("/api/visit-notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appointmentId,
          summary: summary.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save review");
        return;
      }
      setSummary("");
      setMessage(
        `Review saved for ${selected?.patientName ?? "patient"}. They can see it in their History.`,
      );
      await load();
    } catch {
      setError("Could not save review. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-lilac/40 bg-surface p-6">
        <h2 className="font-display text-2xl text-ink">Patient reviews</h2>
        <p className="mt-1 text-sm text-muted">
          Write a clinical review after a visit. The patient sees it in their
          portal History.
        </p>

        <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-ink">Visit</span>
            <select
              value={appointmentId}
              onChange={(e) => setAppointmentId(e.target.value)}
              className="w-full rounded-xl border border-lilac/50 bg-white px-3 py-2.5 outline-none focus:border-rebecca"
            >
              <option value="">Select a patient visit…</option>
              {appointments.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.date} · {a.patientName} — {a.serviceName} (
                  {a.status.replace("_", " ")})
                </option>
              ))}
            </select>
          </label>

          {selected ? (
            <div className="rounded-2xl border border-lilac/30 bg-mist px-4 py-3 text-sm">
              <p className="font-semibold text-ink">{selected.patientName}</p>
              <p className="mt-0.5 text-muted">
                {[selected.patientEmail, selected.patientPhone]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <p className="mt-1 text-muted">
                {selected.serviceName} with {selected.doctorName} ·{" "}
                <span className="capitalize">
                  {selected.status.replace("_", " ")}
                </span>
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-lilac/40 px-4 py-3 text-sm text-muted">
              Pick a visit to attach this review.
            </div>
          )}
        </div>

        <label className="mt-4 block text-sm">
          <span className="mb-1.5 block font-medium text-ink">
            Clinical review
          </span>
          <textarea
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            rows={5}
            placeholder="Progress, findings, home advice, next focus…"
            className="w-full resize-y rounded-xl border border-lilac/50 bg-white px-3 py-2.5 outline-none focus:border-rebecca"
          />
        </label>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button type="button" onClick={() => void saveReview()} disabled={saving}>
            {saving ? "Saving…" : "Save review"}
          </Button>
          {message ? (
            <p className="text-sm text-emerald-800">{message}</p>
          ) : null}
          {error ? <p className="text-sm text-rose-800">{error}</p> : null}
        </div>
      </section>

      <section className="rounded-3xl border border-lilac/40 bg-surface p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3 className="font-display text-xl text-ink">Recent reviews</h3>
            <p className="mt-1 text-sm text-muted">
              Visible to the matching patient in their History.
            </p>
          </div>
          <label className="block w-full text-sm sm:max-w-xs">
            <span className="sr-only">Search reviews</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search patient or text"
              className="w-full rounded-xl border border-lilac/50 bg-white px-3 py-2 outline-none focus:border-rebecca"
            />
          </label>
        </div>

        {loading ? (
          <p className="mt-6 text-sm text-muted">Loading…</p>
        ) : filteredNotes.length === 0 ? (
          <p className="mt-6 text-sm text-muted">
            No patient reviews yet. Save one above after a visit.
          </p>
        ) : (
          <ul className="mt-6 space-y-3">
            {filteredNotes.map((n) => (
              <li
                key={n.id}
                className={cn(
                  "rounded-2xl border border-lilac/30 bg-mist p-4 text-sm",
                )}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-semibold text-ink">
                    {n.patientName || "Patient"}
                  </p>
                  <p className="text-xs text-muted">{formatWhen(n.createdAt)}</p>
                </div>
                <p className="mt-0.5 text-xs text-muted">
                  By {n.authorName}
                  {n.appointmentLabel ? ` · ${n.appointmentLabel}` : ""}
                </p>
                <p className="mt-2 whitespace-pre-wrap leading-relaxed text-ink">
                  {n.summary}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
