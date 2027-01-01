"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { AppointmentRow } from "@/lib/appointments";
import {
  STORE_KEYS,
  type StoredWaitlistEntry,
} from "@/lib/local-store";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import {
  confirmWhatsAppUrl,
  reminderWhatsAppUrl,
  whatsappUrl,
} from "@/lib/whatsapp";
import type { AppointmentStatus } from "@/types/database";

function patientWhatsApp(a: AppointmentRow, kind: "confirm" | "remind") {
  const base = {
    patientName: a.patientName,
    date: a.date,
    time: a.time,
    doctorName: a.doctorName,
    patientPhone: a.patientPhone,
  };
  return kind === "confirm"
    ? confirmWhatsAppUrl({ ...base, serviceName: a.serviceName })
    : reminderWhatsAppUrl(base);
}

const statusStyles: Record<string, string> = {
  pending: "bg-amber-100 text-amber-900",
  confirmed: "bg-emerald-100 text-emerald-900",
  completed: "bg-lilac-soft text-plum",
  cancelled: "bg-stone-200 text-stone-700",
  no_show: "bg-rose-100 text-rose-900",
};

function loadWaitlist(): StoredWaitlistEntry[] {
  try {
    const raw = localStorage.getItem(STORE_KEYS.waitlist);
    if (!raw) return [];
    return JSON.parse(raw) as StoredWaitlistEntry[];
  } catch {
    return [];
  }
}

export function AppointmentsBoard() {
  const [rows, setRows] = useState<AppointmentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState<string | null>(null);
  const [offer, setOffer] = useState<{
    appointment: AppointmentRow;
    candidates: StoredWaitlistEntry[];
  } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/appointments");
      const data = await res.json();
      setRows(data.appointments ?? []);
    } catch {
      setNote("Could not load appointments. Try refresh.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const sorted = useMemo(
    () =>
      [...rows].sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
    [rows],
  );

  async function setStatus(id: string, status: AppointmentStatus) {
    const res = await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNote(data.error || "Update failed");
      return false;
    }
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r)),
    );
    return true;
  }

  async function confirm(row: AppointmentRow) {
    const res = await fetch(`/api/appointments/${row.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "confirmed" }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNote(data.error || "Confirm failed");
      return;
    }
    setRows((prev) =>
      prev.map((r) =>
        r.id === row.id ? { ...r, status: "confirmed" } : r,
      ),
    );
    setOffer(null);
    if (data.email?.ok) {
      setNote(
        "Confirmed and emailed. Use WA confirm if you also want a chat message.",
      );
    } else {
      setNote("Confirmed. Tap WA confirm to message the patient.");
    }
  }

  async function complete(id: string) {
    if (await setStatus(id, "completed")) {
      setNote("Marked completed.");
    }
  }

  async function cancel(row: AppointmentRow) {
    if (!(await setStatus(row.id, "cancelled"))) return;
    const waitlist = loadWaitlist().filter((w) => !w.notifiedAt);
    const candidates = waitlist.filter(
      (w) =>
        (!w.preferredDoctorId || w.preferredDoctorId === row.doctorId) &&
        (!w.serviceId || w.serviceId === row.serviceId),
    );
    setOffer({ appointment: row, candidates });
    setNote(
      candidates.length
        ? "Cancelled. Offer this slot to someone on the waitlist."
        : "Cancelled. No matching waitlist entries right now.",
    );
  }

  function markNotified(entryId: string) {
    const all = loadWaitlist().map((w) =>
      w.id === entryId ? { ...w, notifiedAt: new Date().toISOString() } : w,
    );
    localStorage.setItem(STORE_KEYS.waitlist, JSON.stringify(all));
    setOffer((prev) =>
      prev
        ? {
            ...prev,
            candidates: prev.candidates.filter((c) => c.id !== entryId),
          }
        : null,
    );
  }

  return (
    <section className="rounded-[1.5rem] border border-lilac/40 bg-surface p-4 sm:rounded-3xl sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl text-ink">Appointments</h2>
          <p className="mt-1 text-sm text-muted">
            Review requests, confirm visits, and free up cancelled slots.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          className="rounded-full border border-lilac/50 px-4 py-2 text-sm font-semibold text-rebecca hover:border-rebecca/40"
        >
          Refresh
        </button>
      </div>

      {note ? (
        <p className="mt-4 rounded-xl bg-lilac-soft px-3 py-2 text-sm text-plum">
          {note}
        </p>
      ) : null}

      {offer && offer.candidates.length > 0 ? (
        <div className="mt-4 rounded-2xl border border-rebecca/30 bg-mist p-4">
          <p className="text-sm font-semibold text-ink">
            Waitlist offers for {offer.appointment.date} ·{" "}
            {offer.appointment.time}
          </p>
          <ul className="mt-3 space-y-2">
            {offer.candidates.map((c) => {
              const msg = `Hi ${c.patientName}, a slot opened at Avance Physiotherapy with ${offer.appointment.doctorName} on ${offer.appointment.date} at ${offer.appointment.time}. Reply YES to book.`;
              const wa = whatsappUrl(msg, c.phone);
              return (
                <li
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface px-3 py-2 text-sm"
                >
                  <span>
                    {c.patientName} · {c.phone}
                  </span>
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#128C7E] px-3 py-1 text-xs font-semibold text-white"
                    onClick={() => markNotified(c.id)}
                  >
                    <WhatsAppIcon className="h-3.5 w-3.5" />
                    Offer
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      {loading ? (
        <p className="mt-6 text-sm text-muted">Loading appointments…</p>
      ) : sorted.length === 0 ? (
        <p className="mt-6 text-sm text-muted">
          No appointments yet. New bookings from the website will appear here.
        </p>
      ) : (
        <>
          {/* Mobile cards */}
          <ul className="mt-6 space-y-3 md:hidden">
            {sorted.map((a) => (
              <li
                key={a.id}
                className="rounded-2xl border border-lilac/30 bg-mist p-4 text-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-ink">
                      {a.date} · {a.time}
                    </p>
                    <p className="mt-1 text-ink">{a.patientName}</p>
                    <p className="text-muted">{a.patientPhone}</p>
                    <p className="mt-2 text-muted">
                      {a.serviceName} · {a.doctorName}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${statusStyles[a.status]}`}
                  >
                    {a.status.replace("_", " ")}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 border-t border-lilac/30 pt-3">
                  {a.status === "pending" ? (
                    <button
                      type="button"
                      onClick={() => void confirm(a)}
                      className="min-h-10 rounded-full bg-emerald-100 px-3 text-xs font-semibold text-emerald-800"
                    >
                      Confirm
                    </button>
                  ) : null}
                  {a.status === "pending" ? (
                    <a
                      href={patientWhatsApp(a, "confirm")}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#128C7E] px-3 text-xs font-semibold text-white"
                    >
                      <WhatsAppIcon className="h-3.5 w-3.5" />
                      Confirm
                    </a>
                  ) : null}
                  {a.status === "pending" || a.status === "confirmed" ? (
                    <>
                      <a
                        href={patientWhatsApp(a, "remind")}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#25D366] px-3 text-xs font-semibold text-white"
                      >
                        <WhatsAppIcon className="h-3.5 w-3.5" />
                        Remind
                      </a>
                      <button
                        type="button"
                        onClick={() => void cancel(a)}
                        className="min-h-10 rounded-full bg-rose-100 px-3 text-xs font-semibold text-rose-800"
                      >
                        Cancel
                      </button>
                    </>
                  ) : null}
                  {a.status === "confirmed" ? (
                    <button
                      type="button"
                      onClick={() => void complete(a.id)}
                      className="min-h-10 rounded-full bg-lilac-soft px-3 text-xs font-semibold text-plum"
                    >
                      Complete
                    </button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>

          {/* Desktop table */}
          <div className="mt-6 hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-lilac/40 text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="py-2 pr-3 font-semibold">When</th>
                  <th className="py-2 pr-3 font-semibold">Patient</th>
                  <th className="py-2 pr-3 font-semibold">Service</th>
                  <th className="py-2 pr-3 font-semibold">Doctor</th>
                  <th className="py-2 pr-3 font-semibold">Status</th>
                  <th className="py-2 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((a) => (
                  <tr key={a.id} className="border-b border-lilac/20">
                    <td className="py-3 pr-3 font-medium text-ink">
                      {a.date}
                      <br />
                      <span className="font-normal text-muted">{a.time}</span>
                    </td>
                    <td className="py-3 pr-3">
                      {a.patientName}
                      <br />
                      <span className="text-muted">{a.patientPhone}</span>
                    </td>
                    <td className="py-3 pr-3">{a.serviceName}</td>
                    <td className="py-3 pr-3">{a.doctorName}</td>
                    <td className="py-3 pr-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${statusStyles[a.status]}`}
                      >
                        {a.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="py-3">
                      <div className="flex flex-wrap gap-2">
                        {a.status === "pending" ? (
                          <>
                            <button
                              type="button"
                              onClick={() => void confirm(a)}
                              className="text-xs font-semibold text-emerald-700 hover:underline"
                            >
                              Confirm
                            </button>
                            <a
                              href={patientWhatsApp(a, "confirm")}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#128C7E] hover:underline"
                            >
                              <WhatsAppIcon className="h-3.5 w-3.5" />
                              Confirm
                            </a>
                          </>
                        ) : null}
                        {a.status === "pending" || a.status === "confirmed" ? (
                          <>
                            <a
                              href={patientWhatsApp(a, "remind")}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#25D366] hover:underline"
                            >
                              <WhatsAppIcon className="h-3.5 w-3.5" />
                              Remind
                            </a>
                            <button
                              type="button"
                              onClick={() => void cancel(a)}
                              className="text-xs font-semibold text-rose-700 hover:underline"
                            >
                              Cancel → waitlist
                            </button>
                          </>
                        ) : null}
                        {a.status === "confirmed" ? (
                          <button
                            type="button"
                            onClick={() => void complete(a.id)}
                            className="text-xs font-semibold text-plum hover:underline"
                          >
                            Complete
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
