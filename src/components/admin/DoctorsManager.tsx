"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { Doctor } from "@/types/database";

export function DoctorsManager() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [name, setName] = useState("");
  const [title, setTitle] = useState("Physiotherapist");
  const [bio, setBio] = useState("");
  const [specialties, setSpecialties] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [photoDrafts, setPhotoDrafts] = useState<Record<string, string>>({});
  const [savingPhotoId, setSavingPhotoId] = useState<string | null>(null);
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/doctors");
      const data = await res.json();
      const list = (data.doctors ?? []) as Doctor[];
      setDoctors(list);
      const drafts: Record<string, string> = {};
      for (const d of list) {
        drafts[d.id] = d.photoUrl ?? "";
      }
      setPhotoDrafts(drafts);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function addDoctor(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    const res = await fetch("/api/doctors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, title, bio, specialties }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMessage(data.error || "Could not add doctor");
      return;
    }
    setName("");
    setBio("");
    setSpecialties("");
    setMessage(`Added ${data.doctor.name}. They appear on /doctors and booking.`);
    await load();
  }

  async function toggleActive(doc: Doctor) {
    const res = await fetch(`/api/doctors/${doc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !doc.active }),
    });
    if (res.ok) await load();
  }

  async function savePhoto(doc: Doctor) {
    setSavingPhotoId(doc.id);
    setMessage(null);
    try {
      const res = await fetch(`/api/doctors/${doc.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photoUrl: photoDrafts[doc.id] ?? "" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || "Could not save photo");
        return;
      }
      setMessage(`Photo updated for ${doc.name}.`);
      await load();
    } finally {
      setSavingPhotoId(null);
    }
  }

  async function uploadLocalPhoto(doc: Doctor, file: File | null) {
    if (!file) return;
    setUploadingId(doc.id);
    setMessage(null);
    try {
      const body = new FormData();
      body.append("file", file);
      const res = await fetch(`/api/doctors/${doc.id}/photo`, {
        method: "POST",
        body,
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || "Could not upload photo");
        return;
      }
      setMessage(`Photo uploaded for ${doc.name}.`);
      await load();
    } catch {
      setMessage("Could not upload photo. Try again.");
    } finally {
      setUploadingId(null);
    }
  }

  return (
    <div className="grid gap-6">
      <section className="rounded-3xl border border-lilac/40 bg-surface p-6">
        <h2 className="font-display text-2xl text-ink">Add doctor</h2>
        <p className="mt-1 text-sm text-muted">
          Saves to Supabase immediately — no code change needed when someone joins.
          Add their photo after creating the profile.
        </p>
        <form onSubmit={addDoctor} className="mt-5 grid gap-3 sm:grid-cols-2">
          <label className="text-sm">
            <span className="font-medium text-ink">Full name</span>
            <input
              required
              className="mt-1 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Dr …"
            />
          </label>
          <label className="text-sm">
            <span className="font-medium text-ink">Title</span>
            <input
              className="mt-1 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <label className="text-sm sm:col-span-2">
            <span className="font-medium text-ink">Specialties (comma-separated)</span>
            <input
              className="mt-1 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
              value={specialties}
              onChange={(e) => setSpecialties(e.target.value)}
              placeholder="MSK, Sports, Post-op"
            />
          </label>
          <label className="text-sm sm:col-span-2">
            <span className="font-medium text-ink">Bio</span>
            <textarea
              className="mt-1 min-h-24 w-full rounded-xl border border-lilac/50 bg-mist px-3 py-2.5 outline-none focus:border-rebecca"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </label>
          <div className="sm:col-span-2">
            <Button type="submit">Add doctor</Button>
          </div>
        </form>
        {message ? (
          <p className="mt-3 text-sm text-rebecca">{message}</p>
        ) : null}
      </section>

      <section className="rounded-3xl border border-lilac/40 bg-surface p-6">
        <h2 className="font-display text-2xl text-ink">Clinic doctors</h2>
        <p className="mt-1 text-sm text-muted">
          Upload a photo from your computer (JPG/PNG/WebP, under 5MB), or paste
          a public image URL. It shows on the public Doctors page.
        </p>
        {loading ? (
          <p className="mt-4 text-sm text-muted">Loading…</p>
        ) : (
          <ul className="mt-6 space-y-4">
            {doctors.map((d) => (
              <li
                key={d.id}
                className="rounded-2xl border border-lilac/30 bg-mist px-4 py-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-1 gap-3">
                    {d.photoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={d.photoUrl}
                        alt=""
                        className="h-16 w-16 shrink-0 rounded-2xl object-cover"
                      />
                    ) : (
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-plum text-sm font-semibold text-white">
                        AP
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-semibold text-ink">{d.name}</p>
                      <p className="text-sm text-muted">{d.title}</p>
                      {d.bio ? (
                        <p className="mt-2 text-sm text-muted">{d.bio}</p>
                      ) : null}
                      {d.specialties?.length ? (
                        <p className="mt-2 text-xs text-rebecca">
                          {d.specialties.join(" · ")}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                        d.active
                          ? "bg-emerald-100 text-emerald-900"
                          : "bg-stone-200 text-stone-700"
                      }`}
                    >
                      {d.active ? "Active" : "Inactive"}
                    </span>
                    <button
                      type="button"
                      onClick={() => void toggleActive(d)}
                      className="text-xs font-semibold text-rebecca hover:underline"
                    >
                      {d.active ? "Deactivate" : "Activate"}
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  <label className="block text-sm">
                    <span className="font-medium text-ink">Upload from computer</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="mt-1 block w-full text-sm text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-rebecca file:px-3 file:py-2 file:text-sm file:font-semibold file:text-white"
                      disabled={uploadingId === d.id}
                      onChange={(e) => {
                        const file = e.target.files?.[0] ?? null;
                        e.target.value = "";
                        void uploadLocalPhoto(d, file);
                      }}
                    />
                    {uploadingId === d.id ? (
                      <span className="mt-1 block text-xs text-muted">
                        Uploading…
                      </span>
                    ) : null}
                  </label>

                  <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                    <label className="block flex-1 text-sm">
                      <span className="font-medium text-ink">
                        Or photo URL
                      </span>
                      <input
                        className="mt-1 w-full rounded-xl border border-lilac/50 bg-white px-3 py-2 outline-none focus:border-rebecca"
                        value={photoDrafts[d.id] ?? ""}
                        onChange={(e) =>
                          setPhotoDrafts((prev) => ({
                            ...prev,
                            [d.id]: e.target.value,
                          }))
                        }
                        placeholder="https://…/doctor.jpg"
                      />
                    </label>
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={savingPhotoId === d.id}
                      onClick={() => void savePhoto(d)}
                    >
                      {savingPhotoId === d.id ? "Saving…" : "Save URL"}
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
