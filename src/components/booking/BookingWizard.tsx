"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { addDays, format } from "date-fns";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { clinic } from "@/lib/clinic";
import { cn, formatInr, isValidPhone } from "@/lib/utils";
import type { Doctor, Service } from "@/types/database";

const slots = [
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
];

type Props = {
  initialDoctors?: Doctor[];
  initialServices?: Service[];
  initialSource?: string;
};

function pickDefaults(
  docs: Doctor[],
  svcs: Service[],
  qService: string | null,
  qDoctor: string | null,
) {
  const matchedService =
    svcs.find((s) => s.id === qService) ||
    svcs.find((s) => s.name.toLowerCase().includes("assessment")) ||
    svcs[0];
  const matchedDoctor = docs.find((d) => d.id === qDoctor) || docs[0];
  return {
    serviceId: matchedService?.id ?? "",
    doctorId: matchedDoctor?.id ?? "",
  };
}

export function BookingWizard({
  initialDoctors,
  initialServices,
  initialSource,
}: Props) {
  const searchParams = useSearchParams();
  const seeded =
    Boolean(initialDoctors?.length) && Boolean(initialServices?.length);
  const defaults = seeded
    ? pickDefaults(
        initialDoctors!,
        initialServices!,
        searchParams.get("service"),
        searchParams.get("doctor"),
      )
    : { serviceId: "", doctorId: "" };

  const [doctors, setDoctors] = useState<Doctor[]>(initialDoctors ?? []);
  const [services, setServices] = useState<Service[]>(initialServices ?? []);
  const [source, setSource] = useState<string>(
    seeded ? initialSource || "supabase" : "loading",
  );
  const [step, setStep] = useState(0);
  const [serviceId, setServiceId] = useState(defaults.serviceId);
  const [doctorId, setDoctorId] = useState(defaults.doctorId);
  const [date, setDate] = useState("");
  const [time, setTime] = useState(slots[2]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [emailNote, setEmailNote] = useState<string | null>(null);
  const [takenSlots, setTakenSlots] = useState<string[]>([]);

  useEffect(() => {
    setDate(format(addDays(new Date(), 1), "yyyy-MM-dd"));
    if (seeded) {
      const next = pickDefaults(
        initialDoctors!,
        initialServices!,
        searchParams.get("service"),
        searchParams.get("doctor"),
      );
      setDoctors(initialDoctors!);
      setServices(initialServices!);
      setSource(initialSource || "supabase");
      setServiceId(next.serviceId);
      setDoctorId(next.doctorId);
      return;
    }

    fetch("/api/catalog")
      .then((r) => r.json())
      .then((data) => {
        const docs = (data.doctors || []) as Doctor[];
        const svcs = (data.services || []) as Service[];
        setDoctors(docs);
        setServices(svcs);
        setSource(data.source || "unknown");

        const next = pickDefaults(
          docs,
          svcs,
          searchParams.get("service"),
          searchParams.get("doctor"),
        );
        if (next.serviceId) setServiceId(next.serviceId);
        if (next.doctorId) setDoctorId(next.doctorId);
      })
      .catch(() => setSource("error"));
  }, [searchParams, seeded, initialDoctors, initialServices, initialSource]);

  useEffect(() => {
    if (!doctorId || !date) {
      setTakenSlots([]);
      return;
    }
    let cancelled = false;
    fetch(
      `/api/appointments/availability?doctorId=${encodeURIComponent(doctorId)}&date=${encodeURIComponent(date)}`,
    )
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        const taken = (data.taken ?? []) as string[];
        setTakenSlots(taken);
        setTime((current) =>
          taken.includes(current)
            ? slots.find((s) => !taken.includes(s)) || ""
            : current,
        );
      })
      .catch(() => {
        if (!cancelled) setTakenSlots([]);
      });
    return () => {
      cancelled = true;
    };
  }, [doctorId, date]);

  const service = services.find((s) => s.id === serviceId);
  const doctor = doctors.find((d) => d.id === doctorId);
  const dates = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const d = addDays(new Date(), i + 1);
        return { value: format(d, "yyyy-MM-dd"), label: format(d, "EEE d MMM") };
      }),
    [],
  );

  const canNext =
    step === 0
      ? Boolean(serviceId)
      : step === 1
        ? Boolean(doctorId)
        : step === 2
          ? Boolean(date && time && !takenSlots.includes(time))
          : name.trim().length > 1 &&
            email.includes("@") &&
            isValidPhone(phone) &&
            (!clinic.notesRequired || notes.trim().length >= 8);

  async function submit() {
    setSubmitting(true);
    setEmailNote(null);
    try {
      const res = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId,
          doctorId,
          date,
          time,
          name,
          email,
          phone,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Booking failed");

      try {
        const existing = JSON.parse(localStorage.getItem("ap_bookings") || "[]");
        localStorage.setItem(
          "ap_bookings",
          JSON.stringify([data.booking, ...existing]),
        );
      } catch {
        /* optional */
      }

      // Never surface provider/email errors to patients
      setEmailNote(
        data.email?.ok
          ? "A confirmation email was sent."
          : null,
      );
      setSubmitted(true);
    } catch (err) {
      setEmailNote(err instanceof Error ? err.message : "Booking failed");
    } finally {
      setSubmitting(false);
    }
  }

  if (source === "loading") {
    return (
      <div className="rounded-[2rem] border border-lilac/40 bg-surface p-8 text-sm text-muted">
        Loading doctors and services…
      </div>
    );
  }

  if (source === "error" || !services.length || !doctors.length) {
    return (
      <div className="rounded-[2rem] border border-rose-200 bg-rose-50 p-8 text-sm text-rose-900">
        Online booking is temporarily unavailable. Please WhatsApp us on{" "}
        <span className="font-semibold">{clinic.phoneDisplay}</span> to book.
        <div className="mt-4">
          <WhatsAppButton />
        </div>
      </div>
    );
  }

  if (submitted && service && doctor) {
    return (
      <div className="rounded-[2rem] border border-lilac/40 bg-surface p-8 text-center sm:p-12">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-lilac-soft text-rebecca">
          <Check className="h-7 w-7" aria-hidden />
        </div>
        <h2 className="mt-5 font-display text-3xl text-ink">Request received</h2>
        <p className="mx-auto mt-3 max-w-md text-muted">
          {clinic.bookingRequiresConfirmation
            ? "Our team will confirm your appointment shortly by email or WhatsApp."
            : "Your appointment is confirmed."}
        </p>
        {emailNote ? (
          <p className="mx-auto mt-3 max-w-md text-sm text-rebecca">{emailNote}</p>
        ) : null}
        <dl className="mx-auto mt-8 max-w-sm space-y-2 text-left text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Service</dt>
            <dd className="font-medium text-ink">{service.name}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Doctor</dt>
            <dd className="font-medium text-ink">{doctor.name}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">When</dt>
            <dd className="font-medium text-ink">
              {date} · {time}
            </dd>
          </div>
        </dl>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button href="/patient">Go to patient portal</Button>
          <WhatsAppButton
            message={`Hi Avance, I requested a home physiotherapy visit with ${doctor.name} on ${date} at ${time} for ${service.name}. Name: ${name}.`}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[1.5rem] border border-lilac/40 bg-surface p-4 sm:rounded-[2rem] sm:p-8">
      <ol className="mb-8 flex flex-wrap gap-2">
        {["Service", "Doctor", "Schedule", "Details"].map((label, i) => (
          <li
            key={label}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-semibold",
              i === step
                ? "bg-rebecca text-white"
                : i < step
                  ? "bg-lilac-soft text-plum"
                  : "bg-mist text-muted",
            )}
          >
            {i + 1}. {label}
          </li>
        ))}
      </ol>

      {step === 0 ? (
        <div className="grid gap-3">
          {services.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setServiceId(s.id)}
              className={cn(
                "rounded-2xl border p-4 text-left transition",
                serviceId === s.id
                  ? "border-rebecca bg-lilac-soft/60"
                  : "border-lilac/40 hover:border-rebecca/40",
              )}
            >
              <div className="flex justify-between gap-3">
                <span className="font-semibold text-ink">{s.name}</span>
                <span className="text-sm text-muted">{formatInr(s.priceInr)}</span>
              </div>
              <p className="mt-1 text-sm text-muted">
                {s.durationMin} min · {s.description}
              </p>
            </button>
          ))}
        </div>
      ) : null}

      {step === 1 ? (
        <div className="grid gap-3">
          {doctors.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDoctorId(d.id)}
              className={cn(
                "rounded-2xl border p-4 text-left transition",
                doctorId === d.id
                  ? "border-rebecca bg-lilac-soft/60"
                  : "border-lilac/40 hover:border-rebecca/40",
              )}
            >
              <p className="font-semibold text-ink">{d.name}</p>
              <p className="text-sm text-muted">{d.title}</p>
            </button>
          ))}
        </div>
      ) : null}

      {step === 2 ? (
        <div className="space-y-6">
          <div>
            <p className="mb-2 text-sm font-semibold text-ink">Pick a date</p>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {dates.map((d) => (
                <button
                  key={d.value}
                  type="button"
                  onClick={() => setDate(d.value)}
                  className={cn(
                    "shrink-0 rounded-2xl border px-3 py-3 text-sm",
                    date === d.value
                      ? "border-rebecca bg-rebecca text-white"
                      : "border-lilac/40 text-ink hover:border-rebecca/40",
                  )}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold text-ink">
              Pick a time ({clinic.timezone})
            </p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {slots.map((slot) => {
                const taken = takenSlots.includes(slot);
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={taken}
                    onClick={() => setTime(slot)}
                    className={cn(
                      "rounded-xl border py-2.5 text-sm font-medium",
                      taken
                        ? "cursor-not-allowed border-lilac/25 bg-lilac/10 text-muted line-through"
                        : time === slot
                          ? "border-rebecca bg-rebecca text-white"
                          : "border-lilac/40 hover:border-rebecca/40",
                    )}
                  >
                    {slot}
                    {taken ? (
                      <span className="mt-0.5 block text-[0.6rem] font-normal no-underline">
                        Taken
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
            {takenSlots.length > 0 ? (
              <p className="mt-2 text-xs text-muted">
                Greyed times are already booked with this clinician.
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="grid gap-4">
          <label className="block text-sm">
            <span className="font-medium text-ink">Full name</span>
            <input
              className="mt-1 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
            />
          </label>
          <label className="block text-sm">
            <span className="font-medium text-ink">Email</span>
            <input
              type="email"
              className="mt-1 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </label>
          <label className="block text-sm">
            <span className="font-medium text-ink">Phone / WhatsApp</span>
            <input
              className="mt-1 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="tel"
              inputMode="tel"
              placeholder="10-digit mobile"
            />
            {phone.trim() && !isValidPhone(phone) ? (
              <span className="mt-1 block text-xs text-rose-700">
                Enter a valid mobile number
              </span>
            ) : null}
          </label>
          <label className="block text-sm">
            <span className="font-medium text-ink">{clinic.notesLabel}</span>
            <textarea
              className="mt-1 min-h-24 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={clinic.notesPlaceholder}
              required={clinic.notesRequired}
            />
          </label>
          <p className="text-xs text-muted">{clinic.payNote}</p>
        </div>
      ) : null}

      {emailNote && !submitted ? (
        <p className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-800">
          {emailNote}
        </p>
      ) : null}

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          variant="ghost"
          disabled={step === 0 || submitting}
          className="w-full sm:w-auto"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden />
          Back
        </Button>
        {step < 3 ? (
          <Button
            type="button"
            disabled={!canNext}
            className="w-full sm:w-auto"
            onClick={() => setStep((s) => s + 1)}
          >
            Continue
            <ChevronRight className="h-4 w-4" aria-hidden />
          </Button>
        ) : (
          <Button
            type="button"
            disabled={!canNext || submitting}
            className="w-full sm:w-auto"
            onClick={submit}
          >
            {submitting ? "Submitting…" : "Request appointment"}
          </Button>
        )}
      </div>
    </div>
  );
}
