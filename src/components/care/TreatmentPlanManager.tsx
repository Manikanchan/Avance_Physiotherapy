"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { STORE_KEYS, type TreatmentPlan } from "@/lib/local-store";

const seed: TreatmentPlan[] = [
  {
    id: "plan-1",
    patientLabel: "Demo Patient",
    title: "Mechanical LBP recovery",
    goals: "Reduce pain to ≤3/10, walk 30 min comfortably, return to desk work without flare-ups.",
    frequency: "2 sessions / week",
    durationWeeks: 6,
    linkedExercises: "Bird-dog, glute bridge, scapular squeezes",
    active: true,
    createdAt: "2026-12-12",
    updatedAt: "2026-12-20",
  },
];

function loadPlans(): TreatmentPlan[] {
  try {
    const raw = localStorage.getItem(STORE_KEYS.treatmentPlans);
    if (!raw) return seed;
    return JSON.parse(raw) as TreatmentPlan[];
  } catch {
    return seed;
  }
}

type Props = { mode: "doctor" | "patient" };

export function TreatmentPlanManager({ mode }: Props) {
  const [plans, setPlans] = useState<TreatmentPlan[]>([]);
  const [title, setTitle] = useState("");
  const [patientLabel, setPatientLabel] = useState("Demo Patient");
  const [goals, setGoals] = useState("");
  const [frequency, setFrequency] = useState("2 sessions / week");
  const [durationWeeks, setDurationWeeks] = useState(6);
  const [linkedExercises, setLinkedExercises] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const all = loadPlans();
    setPlans(
      mode === "patient"
        ? all.filter((p) => p.patientLabel.toLowerCase().includes("demo"))
        : all,
    );
  }, [mode]);

  function persist(next: TreatmentPlan[]) {
    localStorage.setItem(STORE_KEYS.treatmentPlans, JSON.stringify(next));
    setPlans(
      mode === "patient"
        ? next.filter((p) => p.patientLabel.toLowerCase().includes("demo"))
        : next,
    );
  }

  function createPlan() {
    if (!title.trim() || !goals.trim()) {
      setMessage("Title and goals are required.");
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    const plan: TreatmentPlan = {
      id: `plan-${Date.now()}`,
      patientLabel: patientLabel.trim() || "Patient",
      title: title.trim(),
      goals: goals.trim(),
      frequency: frequency.trim(),
      durationWeeks,
      linkedExercises: linkedExercises.trim(),
      active: true,
      createdAt: today,
      updatedAt: today,
    };
    const all = loadPlans();
    const next = [plan, ...all];
    localStorage.setItem(STORE_KEYS.treatmentPlans, JSON.stringify(next));
    persist(next);
    setTitle("");
    setGoals("");
    setLinkedExercises("");
    setMessage("Treatment plan saved.");
  }

  function toggleActive(id: string) {
    const all = loadPlans().map((p) =>
      p.id === id
        ? {
            ...p,
            active: !p.active,
            updatedAt: new Date().toISOString().slice(0, 10),
          }
        : p,
    );
    persist(all);
  }

  return (
    <div className="grid gap-6">
      {mode === "doctor" ? (
        <section className="rounded-3xl border border-lilac/40 bg-surface p-6">
          <h2 className="font-display text-2xl text-ink">Create treatment plan</h2>
          <p className="mt-1 text-sm text-muted">
            Goals, frequency, and linked home exercises for a patient.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <label className="text-sm sm:col-span-2">
              <span className="font-medium text-ink">Patient</span>
              <input
                className="mt-1 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
                value={patientLabel}
                onChange={(e) => setPatientLabel(e.target.value)}
              />
            </label>
            <label className="text-sm sm:col-span-2">
              <span className="font-medium text-ink">Plan title</span>
              <input
                className="mt-1 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <label className="text-sm sm:col-span-2">
              <span className="font-medium text-ink">Goals</span>
              <textarea
                className="mt-1 min-h-24 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
                value={goals}
                onChange={(e) => setGoals(e.target.value)}
              />
            </label>
            <label className="text-sm">
              <span className="font-medium text-ink">Frequency</span>
              <input
                className="mt-1 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
              />
            </label>
            <label className="text-sm">
              <span className="font-medium text-ink">Duration (weeks)</span>
              <input
                type="number"
                min={1}
                className="mt-1 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
                value={durationWeeks}
                onChange={(e) => setDurationWeeks(Number(e.target.value) || 1)}
              />
            </label>
            <label className="text-sm sm:col-span-2">
              <span className="font-medium text-ink">Linked exercises</span>
              <input
                className="mt-1 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
                value={linkedExercises}
                onChange={(e) => setLinkedExercises(e.target.value)}
                placeholder="e.g. Bird-dog, glute bridge"
              />
            </label>
          </div>
          {message ? (
            <p className="mt-3 text-sm text-rebecca">{message}</p>
          ) : null}
          <div className="mt-4">
            <Button type="button" onClick={createPlan}>
              Save plan
            </Button>
          </div>
        </section>
      ) : null}

      <section className="rounded-3xl border border-lilac/40 bg-surface p-6">
        <h2 className="font-display text-2xl text-ink">
          {mode === "patient" ? "Your treatment plan" : "Active plans"}
        </h2>
        <ul className="mt-5 space-y-4">
          {plans.length === 0 ? (
            <li className="text-sm text-muted">No plans yet.</li>
          ) : (
            plans.map((plan) => (
              <li
                key={plan.id}
                className="rounded-2xl border border-lilac/30 bg-mist p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-ink">{plan.title}</p>
                    <p className="text-sm text-muted">{plan.patientLabel}</p>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      plan.active
                        ? "bg-emerald-100 text-emerald-900"
                        : "bg-stone-200 text-stone-700"
                    }`}
                  >
                    {plan.active ? "Active" : "Paused"}
                  </span>
                </div>
                <p className="mt-3 text-sm text-ink">{plan.goals}</p>
                <p className="mt-2 text-xs text-muted">
                  {plan.frequency} · {plan.durationWeeks} weeks
                  {plan.linkedExercises
                    ? ` · Exercises: ${plan.linkedExercises}`
                    : ""}
                </p>
                {mode === "doctor" ? (
                  <button
                    type="button"
                    onClick={() => toggleActive(plan.id)}
                    className="mt-3 text-xs font-semibold text-rebecca hover:underline"
                  >
                    {plan.active ? "Pause plan" : "Reactivate plan"}
                  </button>
                ) : null}
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
