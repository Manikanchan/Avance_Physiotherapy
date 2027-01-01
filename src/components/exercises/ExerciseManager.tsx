"use client";

import { useEffect, useState } from "react";
import { FileUp, Plus, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  STORE_KEYS,
  defaultLibrary,
  type LibraryExercise,
  type StoredExercise,
} from "@/lib/local-store";

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.size > 400_000) {
      reject(new Error("Keep demo files under ~400KB (or use Supabase Storage later)."));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.readAsDataURL(file);
  });
}

export function ExerciseManager() {
  const [library, setLibrary] = useState<LibraryExercise[]>(defaultLibrary);
  const [assignments, setAssignments] = useState<StoredExercise[]>([]);
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [patientLabel, setPatientLabel] = useState("Demo Patient");
  const [selectedLibId, setSelectedLibId] = useState(defaultLibrary[0]?.id ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLibrary(readJson(STORE_KEYS.library, defaultLibrary));
    setAssignments(readJson(STORE_KEYS.exercises, []));
  }, []);

  function persistLibrary(next: LibraryExercise[]) {
    setLibrary(next);
    localStorage.setItem(STORE_KEYS.library, JSON.stringify(next));
  }

  function persistAssignments(next: StoredExercise[]) {
    setAssignments(next);
    localStorage.setItem(STORE_KEYS.exercises, JSON.stringify(next));
  }

  async function addToLibrary() {
    setError(null);
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    let fileName: string | undefined;
    let fileDataUrl: string | undefined;
    try {
      if (file) {
        fileName = file.name;
        fileDataUrl = await fileToDataUrl(file);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "File error");
      return;
    }

    const item: LibraryExercise = {
      id: `lib-${Date.now()}`,
      title: title.trim(),
      instructions: instructions.trim(),
      fileName,
      fileDataUrl,
    };
    persistLibrary([item, ...library]);
    setTitle("");
    setInstructions("");
    setFile(null);
    setMessage("Added to exercise library.");
  }

  async function assignSelected() {
    setError(null);
    const item = library.find((l) => l.id === selectedLibId);
    if (!item) {
      setError("Pick an exercise from the library.");
      return;
    }
    const assignment: StoredExercise = {
      id: `asg-${Date.now()}`,
      title: item.title,
      instructions: item.instructions,
      fileName: item.fileName,
      fileDataUrl: item.fileDataUrl,
      patientLabel: patientLabel.trim() || "Patient",
      assignedAt: new Date().toISOString().slice(0, 10),
    };
    persistAssignments([assignment, ...assignments]);
    setMessage(`Assigned “${item.title}” to ${assignment.patientLabel}.`);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-3xl border border-lilac/40 bg-surface p-6">
        <h2 className="flex items-center gap-2 font-display text-2xl text-ink">
          <Plus className="h-5 w-5 text-rebecca" aria-hidden />
          Exercise library
        </h2>
        <p className="mt-1 text-sm text-muted">
          Add PDFs/images here. Demo stores small files in the browser; Supabase
          Storage replaces this later (still free tier).
        </p>
        <div className="mt-5 grid gap-3">
          <label className="text-sm">
            <span className="font-medium text-ink">Title</span>
            <input
              className="mt-1 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <label className="text-sm">
            <span className="font-medium text-ink">Instructions</span>
            <textarea
              className="mt-1 min-h-24 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
            />
          </label>
          <label className="text-sm">
            <span className="inline-flex items-center gap-2 font-medium text-ink">
              <FileUp className="h-4 w-4" aria-hidden />
              PDF or image (optional, &lt;400KB demo)
            </span>
            <input
              type="file"
              accept="image/*,.pdf,application/pdf"
              className="mt-1 block w-full text-sm"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </label>
          <Button type="button" onClick={addToLibrary}>
            Save to library
          </Button>
        </div>
        <ul className="mt-6 max-h-64 space-y-2 overflow-y-auto text-sm">
          {library.map((item) => (
            <li
              key={item.id}
              className="rounded-xl border border-lilac/30 bg-mist px-3 py-2"
            >
              <p className="font-semibold text-ink">{item.title}</p>
              <p className="text-muted">{item.instructions}</p>
              {item.fileName ? (
                <p className="mt-1 text-xs text-rebecca">File: {item.fileName}</p>
              ) : null}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-3xl border border-lilac/40 bg-surface p-6">
        <h2 className="flex items-center gap-2 font-display text-2xl text-ink">
          <UserPlus className="h-5 w-5 text-rebecca" aria-hidden />
          Assign to patient
        </h2>
        <div className="mt-5 grid gap-3">
          <label className="text-sm">
            <span className="font-medium text-ink">Patient label</span>
            <input
              className="mt-1 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
              value={patientLabel}
              onChange={(e) => setPatientLabel(e.target.value)}
            />
          </label>
          <label className="text-sm">
            <span className="font-medium text-ink">Exercise</span>
            <select
              className="mt-1 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
              value={selectedLibId}
              onChange={(e) => setSelectedLibId(e.target.value)}
            >
              {library.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          </label>
          <Button type="button" onClick={assignSelected}>
            Assign exercise
          </Button>
        </div>

        {(message || error) && (
          <p
            className={`mt-4 rounded-xl px-3 py-2 text-sm ${
              error ? "bg-rose-50 text-rose-800" : "bg-lilac-soft text-plum"
            }`}
          >
            {error ?? message}
          </p>
        )}

        <h3 className="mt-8 text-sm font-semibold uppercase tracking-wide text-muted">
          Recent assignments
        </h3>
        <ul className="mt-3 space-y-2 text-sm">
          {assignments.length === 0 ? (
            <li className="text-muted">None yet — assign one above.</li>
          ) : (
            assignments.map((a) => (
              <li
                key={a.id}
                className="rounded-xl border border-lilac/30 bg-mist px-3 py-2"
              >
                <p className="font-semibold text-ink">
                  {a.title}{" "}
                  <span className="font-normal text-muted">→ {a.patientLabel}</span>
                </p>
                <p className="text-xs text-muted">{a.assignedAt}</p>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
