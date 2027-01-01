"use client";

import { useEffect, useState } from "react";
import { STORE_KEYS, type FormSubmission } from "@/lib/local-store";
import { formTemplates } from "@/lib/forms";

export function FormSubmissionsReview() {
  const [items, setItems] = useState<FormSubmission[]>([]);

  useEffect(() => {
    try {
      setItems(JSON.parse(localStorage.getItem(STORE_KEYS.formSubmissions) || "[]"));
    } catch {
      setItems([]);
    }
  }, []);

  if (!items.length) {
    return (
      <section className="rounded-3xl border border-lilac/40 bg-surface p-6">
        <h2 className="font-display text-2xl text-ink">Form submissions</h2>
        <p className="mt-2 text-sm text-muted">
          No intake or consent forms yet. Ask the patient to complete them in
          their portal.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-3xl border border-lilac/40 bg-surface p-6">
      <h2 className="font-display text-2xl text-ink">Form submissions</h2>
      <p className="mt-1 text-sm text-muted">
        Private clinic review — not visible on the public website.
      </p>
      <ul className="mt-6 space-y-4">
        {items.map((sub) => {
          const template = formTemplates.find((t) => t.id === sub.templateId);
          return (
            <li
              key={sub.id}
              className="rounded-2xl border border-lilac/30 bg-mist p-4 text-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-ink">
                  {sub.title}{" "}
                  <span className="font-normal text-muted">
                    · {sub.patientLabel}
                  </span>
                </p>
                <span className="rounded-full bg-lilac-soft px-2 py-0.5 text-xs font-semibold uppercase text-plum">
                  {sub.kind}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted">
                {new Date(sub.submittedAt).toLocaleString("en-IN")}
                {sub.signedName ? ` · Signed: ${sub.signedName}` : ""}
              </p>
              <dl className="mt-3 space-y-2">
                {(template?.fields ?? []).map((field) => (
                  <div key={field.id}>
                    <dt className="text-xs text-muted">{field.label}</dt>
                    <dd className="text-ink">
                      {String(sub.answers[field.id] ?? "—")}
                    </dd>
                  </div>
                ))}
              </dl>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
