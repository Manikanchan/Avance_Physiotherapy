"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { formTemplates } from "@/lib/forms";
import {
  STORE_KEYS,
  type FormSubmission,
  type FormTemplate,
} from "@/lib/local-store";

function loadSubmissions(): FormSubmission[] {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEYS.formSubmissions) || "[]");
  } catch {
    return [];
  }
}

function saveSubmissions(items: FormSubmission[]) {
  localStorage.setItem(STORE_KEYS.formSubmissions, JSON.stringify(items));
}

export function PatientForms() {
  const [submissions, setSubmissions] = useState<FormSubmission[]>([]);
  const [activeId, setActiveId] = useState<string>(formTemplates[0].id);
  const [answers, setAnswers] = useState<Record<string, string | boolean>>({});
  const [signedName, setSignedName] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  const template = useMemo(
    () => formTemplates.find((t) => t.id === activeId) as FormTemplate,
    [activeId],
  );

  useEffect(() => {
    setSubmissions(loadSubmissions());
  }, []);

  useEffect(() => {
    setAnswers({});
    setSignedName("");
    setMessage(null);
  }, [activeId]);

  const alreadyDone = submissions.some((s) => s.templateId === template.id);

  function setAnswer(id: string, value: string | boolean) {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  }

  function submit() {
    for (const field of template.fields) {
      if (!field.required) continue;
      const v = answers[field.id];
      if (field.type === "checkbox" || field.type === "yesno") {
        if (field.type === "checkbox" && v !== true) {
          setMessage(`Please confirm: ${field.label}`);
          return;
        }
        if (field.type === "yesno" && v !== "yes" && v !== "no") {
          setMessage(`Please answer: ${field.label}`);
          return;
        }
      } else if (!String(v ?? "").trim()) {
        setMessage(`Please fill: ${field.label}`);
        return;
      }
    }
    if (template.kind === "consent" && signedName.trim().length < 2) {
      setMessage("Type your full name to sign consent.");
      return;
    }

    const entry: FormSubmission = {
      id: `sub-${Date.now()}`,
      templateId: template.id,
      kind: template.kind,
      title: template.title,
      patientLabel: "Demo Patient",
      answers,
      signedName: template.kind === "consent" ? signedName.trim() : undefined,
      submittedAt: new Date().toISOString(),
    };
    const next = [entry, ...submissions.filter((s) => s.templateId !== template.id)];
    saveSubmissions(next);
    setSubmissions(next);
    setMessage("Submitted securely to your clinic record (demo browser storage).");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
      <aside className="rounded-3xl border border-lilac/40 bg-surface p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
          Forms
        </p>
        <ul className="mt-3 flex gap-2 overflow-x-auto pb-1 lg:block lg:space-y-2 lg:overflow-visible lg:pb-0">
          {formTemplates.map((t) => {
            const done = submissions.some((s) => s.templateId === t.id);
            return (
              <li key={t.id} className="shrink-0 lg:w-full">
                <button
                  type="button"
                  onClick={() => setActiveId(t.id)}
                  className={`flex w-full min-w-[11rem] items-start gap-2 rounded-2xl px-3 py-2.5 text-left text-sm transition lg:min-w-0 ${
                    activeId === t.id
                      ? "bg-rebecca text-white"
                      : "bg-mist text-ink hover:bg-lilac-soft"
                  }`}
                >
                  <ClipboardList className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                  <span>
                    <span className="block font-semibold">{t.title}</span>
                    {done ? (
                      <span
                        className={`mt-0.5 inline-flex items-center gap-1 text-xs ${
                          activeId === t.id ? "text-lilac" : "text-rebecca"
                        }`}
                      >
                        <CheckCircle2 className="h-3 w-3" aria-hidden />
                        Completed
                      </span>
                    ) : null}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>

      <section className="rounded-3xl border border-lilac/40 bg-surface p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rebecca">
          {template.kind}
        </p>
        <h2 className="mt-1 font-display text-2xl text-ink">{template.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          {template.description}
        </p>

        {alreadyDone ? (
          <div className="mt-6 rounded-2xl bg-lilac-soft/80 px-4 py-3 text-sm text-plum">
            You already submitted this form. Staff and your doctor can review it
            in their portals. Resubmitting replaces the previous answers.
          </div>
        ) : null}

        <div className="mt-6 space-y-5">
          {template.fields.map((field) => (
            <div key={field.id} className="text-sm">
              <p className="font-medium text-ink">
                {field.label}
                {field.required ? (
                  <span className="text-rebecca"> *</span>
                ) : null}
              </p>
              {field.type === "textarea" ? (
                <textarea
                  className="mt-2 min-h-24 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
                  value={String(answers[field.id] ?? "")}
                  onChange={(e) => setAnswer(field.id, e.target.value)}
                />
              ) : null}
              {field.type === "text" ? (
                <input
                  className="mt-2 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
                  value={String(answers[field.id] ?? "")}
                  onChange={(e) => setAnswer(field.id, e.target.value)}
                />
              ) : null}
              {field.type === "yesno" ? (
                <div className="mt-2 flex gap-2">
                  {(["yes", "no"] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswer(field.id, opt)}
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize ${
                        answers[field.id] === opt
                          ? "bg-rebecca text-white"
                          : "bg-mist text-muted"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              ) : null}
              {field.type === "checkbox" ? (
                <label className="mt-2 flex items-start gap-2 text-muted">
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={answers[field.id] === true}
                    onChange={(e) => setAnswer(field.id, e.target.checked)}
                  />
                  <span>I agree</span>
                </label>
              ) : null}
            </div>
          ))}

          {template.kind === "consent" ? (
            <label className="block text-sm">
              <span className="font-medium text-ink">
                E-signature (type full name) *
              </span>
              <input
                className="mt-2 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
                value={signedName}
                onChange={(e) => setSignedName(e.target.value)}
                placeholder="Your full name"
              />
              <span className="mt-1 block text-xs text-muted">
                Timestamp will be saved with your submission.
              </span>
            </label>
          ) : null}
        </div>

        {message ? (
          <p className="mt-4 rounded-xl bg-lilac-soft px-3 py-2 text-sm text-plum">
            {message}
          </p>
        ) : null}

        <div className="mt-6">
          <Button type="button" onClick={submit}>
            {alreadyDone ? "Update submission" : "Submit form"}
          </Button>
        </div>
      </section>
    </div>
  );
}
