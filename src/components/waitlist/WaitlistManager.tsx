"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { doctorsSeed, servicesSeed } from "@/lib/clinic";
import { demoWaitlist } from "@/lib/demo-data";
import { STORE_KEYS, type StoredWaitlistEntry } from "@/lib/local-store";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { whatsappUrl } from "@/lib/whatsapp";

function load(): StoredWaitlistEntry[] {
  try {
    const raw = localStorage.getItem(STORE_KEYS.waitlist);
    if (!raw) {
      return demoWaitlist.map((w) => ({
        id: w.id,
        patientName: w.patientName,
        phone: w.phone,
        preferredDoctorId: w.preferredDoctorId,
        serviceId: w.serviceId,
        preferredDate: w.preferredDate,
        createdAt: w.createdAt,
      }));
    }
    return JSON.parse(raw) as StoredWaitlistEntry[];
  } catch {
    return [];
  }
}

type Props = { mode: "patient" | "staff" };

export function WaitlistManager({ mode }: Props) {
  const [entries, setEntries] = useState<StoredWaitlistEntry[]>([]);
  const [name, setName] = useState(mode === "patient" ? "Demo Patient" : "");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [serviceId, setServiceId] = useState<string>(servicesSeed[1].id);
  const [doctorId, setDoctorId] = useState<string>(doctorsSeed[0].id);
  const [preferredDate, setPreferredDate] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    setEntries(load());
  }, []);

  function persist(next: StoredWaitlistEntry[]) {
    localStorage.setItem(STORE_KEYS.waitlist, JSON.stringify(next));
    setEntries(next);
  }

  function join() {
    if (!name.trim() || phone.trim().length < 8) {
      setMessage("Name and phone are required.");
      return;
    }
    const entry: StoredWaitlistEntry = {
      id: `wl-${Date.now()}`,
      patientName: name.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      preferredDoctorId: doctorId,
      serviceId,
      preferredDate: preferredDate || undefined,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    persist([entry, ...load()]);
    setMessage("You’re on the waitlist. We’ll offer open slots by WhatsApp/email.");
    if (mode !== "patient") {
      setName("");
      setPhone("");
      setEmail("");
    }
  }

  const visible =
    mode === "patient"
      ? entries.filter((e) => e.patientName.toLowerCase().includes("demo"))
      : entries;

  return (
    <div className="grid gap-6">
      <section className="rounded-3xl border border-lilac/40 bg-surface p-6">
        <h2 className="font-display text-2xl text-ink">
          {mode === "patient" ? "Join waitlist" : "Waitlist"}
        </h2>
        <p className="mt-1 text-sm text-muted">
          When someone cancels, staff can offer the slot with one-click WhatsApp
          (no Twilio cost).
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <label className="text-sm">
            <span className="font-medium text-ink">Name</span>
            <input
              className="mt-1 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className="text-sm">
            <span className="font-medium text-ink">Phone / WhatsApp</span>
            <input
              className="mt-1 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </label>
          <label className="text-sm">
            <span className="font-medium text-ink">Email (optional)</span>
            <input
              type="email"
              className="mt-1 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label className="text-sm">
            <span className="font-medium text-ink">Preferred date</span>
            <input
              type="date"
              className="mt-1 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
            />
          </label>
          <label className="text-sm">
            <span className="font-medium text-ink">Service</span>
            <select
              className="mt-1 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
              value={serviceId}
              onChange={(e) => setServiceId(e.target.value)}
            >
              {servicesSeed.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="font-medium text-ink">Doctor</span>
            <select
              className="mt-1 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
            >
              {doctorsSeed.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        {message ? (
          <p className="mt-3 text-sm text-rebecca">{message}</p>
        ) : null}
        <div className="mt-4">
          <Button type="button" onClick={join}>
            {mode === "patient" ? "Join waitlist" : "Add to waitlist"}
          </Button>
        </div>
      </section>

      <section className="rounded-3xl border border-lilac/40 bg-surface p-6">
        <h3 className="font-display text-xl text-ink">Current queue</h3>
        <ul className="mt-4 space-y-3">
          {visible.length === 0 ? (
            <li className="text-sm text-muted">Queue is empty.</li>
          ) : (
            visible.map((entry) => {
              const doctor = doctorsSeed.find(
                (d) => d.id === entry.preferredDoctorId,
              )?.name;
              const service = servicesSeed.find(
                (s) => s.id === entry.serviceId,
              )?.name;
              const phone = entry.phone.replace(/\D/g, "");
              const wa = whatsappUrl(
                `Hi ${entry.patientName}, checking in from Avance Physiotherapy about waitlist availability.`,
              ).replace(/wa\.me\/\d+/, `wa.me/91${phone.slice(-10)}`);
              return (
                <li
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-lilac/30 bg-mist px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-ink">{entry.patientName}</p>
                    <p className="text-muted">
                      {service} · {doctor}
                      {entry.preferredDate ? ` · prefers ${entry.preferredDate}` : ""}
                      {entry.notifiedAt ? " · notified" : ""}
                    </p>
                  </div>
                  {mode === "staff" ? (
                    <a
                      href={wa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-2 text-xs font-semibold text-white"
                    >
                      <WhatsAppIcon className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                  ) : null}
                </li>
              );
            })
          )}
        </ul>
      </section>
    </div>
  );
}
