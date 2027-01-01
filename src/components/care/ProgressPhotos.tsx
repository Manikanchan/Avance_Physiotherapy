"use client";

import { useEffect, useState } from "react";
import { ImagePlus, Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { STORE_KEYS, type ProgressPhoto } from "@/lib/local-store";

function loadPhotos(): ProgressPhoto[] {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEYS.progressPhotos) || "[]");
  } catch {
    return [];
  }
}

function readFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.size > 350_000) {
      reject(
        new Error(
          "Compress photos under ~350KB for demo storage. Supabase private bucket handles larger files later.",
        ),
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 1280;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.onerror = () => resolve(String(reader.result));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Could not read image"));
    reader.readAsDataURL(file);
  });
}

type Props = { mode: "patient" | "clinic" };

export function ProgressPhotos({ mode }: Props) {
  const [photos, setPhotos] = useState<ProgressPhoto[]>([]);
  const [caption, setCaption] = useState("");
  const [takenAt, setTakenAt] = useState("");
  const [patientLabel, setPatientLabel] = useState("Demo Patient");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setTakenAt(new Date().toISOString().slice(0, 10));
    const all = loadPhotos();
    setPhotos(
      mode === "patient"
        ? all.filter((p) => p.patientLabel.toLowerCase().includes("demo"))
        : all,
    );
  }, [mode]);

  async function upload() {
    setError(null);
    if (!file) {
      setError("Choose a photo first.");
      return;
    }
    try {
      const dataUrl = await readFile(file);
      const photo: ProgressPhoto = {
        id: `photo-${Date.now()}`,
        patientLabel: patientLabel.trim() || "Patient",
        caption: caption.trim() || "Progress photo",
        takenAt,
        fileName: file.name,
        dataUrl,
        createdAt: new Date().toISOString(),
      };
      const next = [photo, ...loadPhotos()];
      localStorage.setItem(STORE_KEYS.progressPhotos, JSON.stringify(next));
      setPhotos(
        mode === "patient"
          ? next.filter((p) => p.patientLabel.toLowerCase().includes("demo"))
          : next,
      );
      setCaption("");
      setFile(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    }
  }

  function remove(id: string) {
    const next = loadPhotos().filter((p) => p.id !== id);
    localStorage.setItem(STORE_KEYS.progressPhotos, JSON.stringify(next));
    setPhotos(
      mode === "patient"
        ? next.filter((p) => p.patientLabel.toLowerCase().includes("demo"))
        : next,
    );
  }

  return (
    <div className="grid gap-6">
      <section className="rounded-3xl border border-lilac/40 bg-surface p-6">
        <div className="flex items-start gap-2">
          <Lock className="mt-1 h-5 w-5 text-rebecca" aria-hidden />
          <div>
            <h2 className="font-display text-2xl text-ink">Progress photos</h2>
            <p className="mt-1 text-sm text-muted">
              Private to patient + clinic staff/doctor. Never shown on the public
              site. Images are compressed client-side to stay within free storage
              limits.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {mode === "clinic" ? (
            <label className="text-sm sm:col-span-2">
              <span className="font-medium text-ink">Patient label</span>
              <input
                className="mt-1 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
                value={patientLabel}
                onChange={(e) => setPatientLabel(e.target.value)}
              />
            </label>
          ) : null}
          <label className="text-sm">
            <span className="font-medium text-ink">Date taken</span>
            <input
              type="date"
              className="mt-1 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
              value={takenAt}
              onChange={(e) => setTakenAt(e.target.value)}
            />
          </label>
          <label className="text-sm">
            <span className="font-medium text-ink">Caption</span>
            <input
              className="mt-1 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="e.g. Week 2 posture"
            />
          </label>
          <label className="text-sm sm:col-span-2">
            <span className="inline-flex items-center gap-2 font-medium text-ink">
              <ImagePlus className="h-4 w-4" aria-hidden />
              Photo
            </span>
            <input
              type="file"
              accept="image/*"
              className="mt-1 block w-full text-sm"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </label>
        </div>
        {error ? (
          <p className="mt-3 text-sm text-rose-700">{error}</p>
        ) : null}
        <div className="mt-4">
          <Button type="button" onClick={upload}>
            Upload private photo
          </Button>
        </div>
      </section>

      <section className="rounded-3xl border border-lilac/40 bg-surface p-6">
        <h3 className="font-display text-xl text-ink">Gallery</h3>
        {photos.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No photos yet.</p>
        ) : (
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((photo) => (
              <li
                key={photo.id}
                className="overflow-hidden rounded-2xl border border-lilac/30 bg-mist"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.dataUrl}
                  alt={photo.caption}
                  className="aspect-[4/3] w-full object-cover"
                />
                <div className="p-3 text-sm">
                  <p className="font-semibold text-ink">{photo.caption}</p>
                  <p className="text-xs text-muted">
                    {photo.takenAt}
                    {mode === "clinic" ? ` · ${photo.patientLabel}` : ""}
                  </p>
                  <button
                    type="button"
                    onClick={() => remove(photo.id)}
                    className="mt-2 text-xs font-semibold text-rose-700 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
