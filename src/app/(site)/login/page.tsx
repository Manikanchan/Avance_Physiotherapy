import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { Logo } from "@/components/brand/Logo";
import { clinic } from "@/lib/clinic";

export const metadata: Metadata = { title: "Login" };

const portals = [
  {
    href: "/patient",
    role: "Patient",
    desc: "Forms, plan, exercises, private photos, history",
  },
  {
    href: "/doctor",
    role: "Doctor",
    desc: "Schedule, forms review, plans, exercises, photos, notes",
  },
  {
    href: "/staff",
    role: "Staff",
    desc: "Bookings, forms, exercises, waitlist, WhatsApp reminders",
  },
  {
    href: "/admin",
    role: "Admin",
    desc: "Doctors, services, analytics, clinic settings",
  },
];

export default function LoginPage() {
  return (
    <div className="section-pad">
      <div className="mx-auto w-full max-w-md px-4 sm:px-0">
        <div className="fx-panel px-6 py-8 text-center sm:px-8">
          <div className="flex justify-center">
            <Logo size="md" showWordmark />
          </div>
          <p className="mt-5 inline-flex items-center gap-2 font-mono text-[0.62rem] uppercase tracking-[0.22em] text-signal">
            <span className="signal-dot" aria-hidden />
            Secure access
          </p>
          <h1 className="mt-3 font-display text-3xl text-ink sm:text-4xl">
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-muted sm:text-base">
            Sign in to your patient, staff, or doctor portal.
          </p>

          <div className="mt-6 text-left">
            <Suspense
              fallback={
                <div className="rounded-2xl border border-lilac/35 bg-mist/80 p-6 text-sm text-muted">
                  Loading…
                </div>
              }
            >
              <LoginForm />
            </Suspense>
          </div>
        </div>

        {clinic.enableDemoPortals ? (
          <div className="mt-8 grid gap-2">
            <p className="text-center text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              Demo shortcuts (dev only)
            </p>
            {portals.map((p) => (
              <Link
                key={p.href}
                href={p.href}
                className="rounded-2xl border border-lilac/40 bg-surface px-4 py-3 transition hover:border-rebecca/50"
              >
                <p className="font-semibold text-ink">{p.role}</p>
                <p className="text-sm text-muted">{p.desc}</p>
              </Link>
            ))}
          </div>
        ) : (
          <p className="mt-6 text-center text-sm text-muted">
            Need help?{" "}
            <a
              href={`mailto:${clinic.email}`}
              className="font-semibold text-rebecca hover:underline"
            >
              Email the clinic
            </a>
          </p>
        )}
      </div>
    </div>
  );
}
