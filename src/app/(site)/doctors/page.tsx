import type { Metadata } from "next";
import { DoctorsDirectory } from "@/components/catalog/DoctorsDirectory";
import { PageHero } from "@/components/layout/PageHero";
import { getCachedCatalog } from "@/lib/catalog";
import { clinic, doctorsSeed } from "@/lib/clinic";
import { isSupabaseConfigured } from "@/lib/supabase/admin";
import type { Doctor } from "@/types/database";

export const metadata: Metadata = { title: "Doctors" };

function seedDoctors(): Doctor[] {
  return doctorsSeed.map((d) => ({
    ...d,
    specialties: [...d.specialties],
  }));
}

async function loadDoctors() {
  if (!isSupabaseConfigured()) return seedDoctors();
  try {
    const catalog = await getCachedCatalog();
    return catalog.doctors;
  } catch {
    return seedDoctors();
  }
}

export default async function DoctorsPage() {
  const doctors = await loadDoctors();

  return (
    <div>
      <PageHero
        eyebrow="Doctors"
        title={clinic.doctorsHeadline}
        description={clinic.doctorsBlurb}
      />
      <div className="section-pad">
        <div className="container-narrow">
          <DoctorsDirectory initialDoctors={doctors} />
        </div>
      </div>
    </div>
  );
}
