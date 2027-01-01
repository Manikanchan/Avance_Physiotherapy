"use client";

import { useCallback, useEffect, useState } from "react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";

type ReminderItem = {
  id: string;
  appointmentId: string;
  patientName: string;
  patientPhone: string;
  date: string;
  time: string;
  status: string;
  doctorName: string;
  serviceName: string;
  whatsappRemind: string;
  whatsappConfirm: string;
  jobDue: boolean;
};

export function RemindersBoard() {
  const [items, setItems] = useState<ReminderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/reminders/queue");
      const data = await res.json();
      if (!res.ok) {
        setNote(data.error || "Could not load reminders");
        setItems([]);
        return;
      }
      setItems(data.items ?? []);
      setNote(null);
    } catch {
      setNote("Could not load reminders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function markWhatsAppSent(appointmentId: string) {
    await fetch("/api/reminders/queue", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appointmentId }),
    }).catch(() => undefined);
    setItems((prev) =>
      prev.map((i) =>
        i.appointmentId === appointmentId ? { ...i, jobDue: false } : i,
      ),
    );
  }

  return (
    <section className="rounded-[1.5rem] border border-lilac/40 bg-surface p-4 sm:rounded-3xl sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl text-ink">Reminders queue</h2>
          <p className="mt-1 text-sm text-muted">
            Next 48 hours. Email runs on cron; WhatsApp is one tap to the
            patient&apos;s number (no Twilio bill).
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
        <p className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-800">
          {note}
        </p>
      ) : null}

      {loading ? (
        <p className="mt-6 text-sm text-muted">Loading…</p>
      ) : items.length === 0 ? (
        <p className="mt-6 text-sm text-muted">
          No upcoming visits in the next 48 hours.
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {items.map((a) => (
            <li
              key={a.id}
              className="flex flex-col gap-3 rounded-2xl border border-lilac/30 bg-mist px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-ink">{a.patientName}</p>
                  {a.jobDue ? (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[0.65rem] font-semibold text-amber-900">
                      Reminder due
                    </span>
                  ) : null}
                  <span className="rounded-full bg-white/80 px-2 py-0.5 text-[0.65rem] font-semibold capitalize text-muted">
                    {a.status}
                  </span>
                </div>
                <p className="mt-1 text-muted">
                  {a.date} · {a.time} · {a.doctorName}
                </p>
                <p className="text-xs text-muted">{a.serviceName}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {a.status === "pending" ? (
                  <a
                    href={a.whatsappConfirm}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#128C7E] px-4 text-xs font-semibold text-white"
                  >
                    <WhatsAppIcon className="h-3.5 w-3.5" />
                    Confirm
                  </a>
                ) : null}
                <a
                  href={a.whatsappRemind}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => void markWhatsAppSent(a.appointmentId)}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#25D366] px-4 text-xs font-semibold text-white"
                >
                  <WhatsAppIcon className="h-3.5 w-3.5" />
                  Remind
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
