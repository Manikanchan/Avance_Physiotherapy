"use client";

import { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import { demoExercises } from "@/lib/demo-data";
import { STORE_KEYS, type StoredExercise } from "@/lib/local-store";

export function PatientExerciseList() {
  const [items, setItems] = useState<StoredExercise[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE_KEYS.exercises);
      const stored = raw ? (JSON.parse(raw) as StoredExercise[]) : [];
      const mine = stored.filter(
        (e) =>
          e.patientLabel.toLowerCase().includes("demo") ||
          e.patientLabel.toLowerCase() === "patient",
      );
      if (mine.length) {
        setItems(mine);
        return;
      }
      setItems(
        demoExercises.map((e) => ({
          id: e.id,
          title: e.title,
          instructions: e.instructions,
          fileName: e.fileUrl ? "prescription.pdf" : undefined,
          fileDataUrl: undefined,
          patientLabel: "Demo Patient",
          assignedAt: e.assignedAt,
        })),
      );
    } catch {
      setItems([]);
    }
  }, []);

  return (
    <section className="rounded-3xl border border-lilac/40 bg-surface p-6">
      <h2 className="font-display text-2xl text-ink">Exercise prescriptions</h2>
      <p className="mt-2 text-sm text-muted">
        Assigned by your clinician. Open attached PDFs or images when provided.
      </p>
      <ul className="mt-6 grid gap-4">
        {items.map((ex) => (
          <li
            key={ex.id}
            className="rounded-2xl border border-lilac/30 bg-mist p-4"
          >
            <div className="flex items-start gap-3">
              <FileText className="mt-0.5 h-5 w-5 text-rebecca" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">{ex.title}</p>
                <p className="mt-1 text-sm text-muted">{ex.instructions}</p>
                <p className="mt-2 text-xs text-muted">Assigned {ex.assignedAt}</p>
                {ex.fileDataUrl ? (
                  <a
                    href={ex.fileDataUrl}
                    download={ex.fileName ?? "exercise"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-block text-sm font-semibold text-rebecca hover:underline"
                  >
                    Open {ex.fileName ?? "attachment"}
                  </a>
                ) : null}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
