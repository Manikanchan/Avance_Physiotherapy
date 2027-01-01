import { unstable_cache } from "next/cache";
import { doctorsSeed, servicesSeed } from "@/lib/clinic";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Doctor, Service } from "@/types/database";

function mapDoctor(d: {
  id: string;
  name: string;
  title: string | null;
  specialties: string[] | null;
  bio: string | null;
  active: boolean;
  photo_url?: string | null;
}): Doctor {
  return {
    id: d.id,
    name: d.name,
    title: d.title ?? "",
    specialties: d.specialties ?? [],
    bio: d.bio ?? "",
    active: d.active,
    photoUrl: d.photo_url ?? undefined,
  };
}

function mapService(s: {
  id: string;
  name: string;
  duration_min: number;
  description: string | null;
  price_inr: number;
}): Service {
  return {
    id: s.id,
    name: s.name,
    durationMin: s.duration_min,
    description: s.description ?? "",
    priceInr: s.price_inr,
  };
}

/** Ensure doctors/services exist in Supabase (UUID ids). Never return seed string ids when DB is live. */
export async function getLiveCatalog(): Promise<{
  doctors: Doctor[];
  services: Service[];
  source: "supabase" | "seeded";
}> {
  const admin = createAdminClient();

  let [{ data: doctors }, { data: services }] = await Promise.all([
    admin
      .from("doctors")
      .select("id, name, title, specialties, bio, active, photo_url")
      .eq("active", true)
      .order("created_at", { ascending: true }),
    admin
      .from("services")
      .select("id, name, duration_min, description, price_inr, active")
      .eq("active", true)
      .order("name", { ascending: true }),
  ]);

  if (!doctors?.length || !services?.length) {
    if (!doctors?.length) {
      await admin.from("doctors").insert(
        doctorsSeed.map((d) => ({
          name: d.name,
          title: d.title,
          specialties: [...d.specialties],
          bio: d.bio,
          active: d.active,
        })),
      );
    }
    if (!services?.length) {
      await admin.from("services").insert(
        servicesSeed.map((s) => ({
          name: s.name,
          duration_min: s.durationMin,
          description: s.description,
          price_inr: s.priceInr,
          active: true,
        })),
      );
    }

    [{ data: doctors }, { data: services }] = await Promise.all([
      admin
        .from("doctors")
        .select("id, name, title, specialties, bio, active, photo_url")
        .eq("active", true)
        .order("created_at", { ascending: true }),
      admin
        .from("services")
        .select("id, name, duration_min, description, price_inr, active")
        .eq("active", true)
        .order("name", { ascending: true }),
    ]);
  }

  if (!doctors?.length || !services?.length) {
    throw new Error("Catalog is empty. Add a doctor and services in Supabase.");
  }

  return {
    source: "supabase" as const,
    doctors: doctors.map(mapDoctor),
    services: services.map(mapService),
  };
}

/** Cached for ~60s so /doctors, /services, /book, /api/catalog stay snappy. */
export const getCachedCatalog = unstable_cache(
  async () => getLiveCatalog(),
  ["avance-live-catalog"],
  { revalidate: 60 },
);
