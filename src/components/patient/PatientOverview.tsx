"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import type { AppointmentRow } from "@/lib/appointments";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export function PatientOverview() {
  const [rows, setRows] = useState<AppointmentRow[]>([]);
  const [email, setEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        let userEmail: string | null = null;
        if (isSupabaseConfigured()) {
          const supabase = createClient();
          const {
            data: { user },
          } = await supabase.auth.getUser();
          userEmail = user?.email ?? null;
          setEmail(userEmail);
        }

        const url = userEmail
          ? `/api/appointments?email=${encodeURIComponent(userEmail)}`
          : "/api/appointments";
        const res = await fetch(url);
        const data = await res.json();
        let list = (data.appointments ?? []) as AppointmentRow[];

        if (!userEmail) {
          setMessage(
            "Sign in to see only your bookings. Showing recent clinic appointments for demo.",
          );
          list = list.slice(-5).reverse();
        } else {
          list = list.filter(
            (a) => a.status === "pending" || a.status === "confirmed",
          );
        }
        setRows(list);
      } catch {
        setMessage("Could not load appointments.");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <section className="rounded-3xl border border-lilac/40 bg-surface p-6">
        <h2 className="font-display text-2xl text-ink">Upcoming</h2>
        {email ? (
          <p className="mt-1 text-xs text-muted">Signed in as {email}</p>
        ) : null}
        {message ? (
          <p className="mt-2 text-sm text-muted">{message}</p>
        ) : null}
        {loading ? (
          <p className="mt-4 text-sm text-muted">Loading…</p>
        ) : rows.length === 0 ? (
          <p className="mt-4 text-sm text-muted">
            No upcoming appointments. Book your next visit.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {rows.map((a) => (
              <li
                key={a.id}
                className="rounded-2xl border border-lilac/30 bg-mist px-4 py-3 text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-ink">
                    {a.date} · {a.time}
                  </span>
                  <span className="rounded-full bg-lilac-soft px-2 py-0.5 text-xs font-semibold capitalize text-plum">
                    {a.status}
                  </span>
                </div>
                <p className="mt-1 text-muted">
                  {a.serviceName} with {a.doctorName}
                </p>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-5 flex flex-wrap gap-3">
          <Button href="/book">Book another visit</Button>
          <Button href="/patient/waitlist" variant="secondary">
            Join waitlist
          </Button>
        </div>
      </section>

      <section className="rounded-3xl border border-lilac/40 bg-plum p-6 text-white">
        <h2 className="font-display text-2xl">Session packages</h2>
        <p className="mt-2 text-lilac">
          Track remaining sessions and pay at clinic (or Razorpay when enabled).
        </p>
        <div className="mt-8">
          <Button href="/patient/packages" variant="light">
            View packages
          </Button>
        </div>
      </section>

      <section className="rounded-3xl border border-lilac/40 bg-surface p-6 lg:col-span-2">
        <h2 className="font-display text-2xl text-ink">Quick links</h2>
        <div className="mt-4 flex flex-wrap gap-3 text-sm">
          <Link href="/patient/forms" className="text-rebecca hover:underline">
            Intake & consent
          </Link>
          <Link href="/patient/plan" className="text-rebecca hover:underline">
            Treatment plan
          </Link>
          <Link href="/patient/exercises" className="text-rebecca hover:underline">
            Exercises
          </Link>
          <Link href="/patient/photos" className="text-rebecca hover:underline">
            Private progress photos
          </Link>
          <Link href="/patient/packages" className="text-rebecca hover:underline">
            Packages
          </Link>
          <Link href="/patient/history" className="text-rebecca hover:underline">
            Visit history
          </Link>
        </div>
      </section>
    </div>
  );
}
