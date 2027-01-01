import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingWizard } from "@/components/booking/BookingWizard";
import { PageHero } from "@/components/layout/PageHero";
import { getCachedCatalog } from "@/lib/catalog";
import { clinic, doctorsSeed, servicesSeed } from "@/lib/clinic";
import { isSupabaseConfigured } from "@/lib/supabase/admin";
import type { Doctor, Service } from "@/types/database";

export const metadata: Metadata = { title: "Book" };

function BookingFallback() {
  return (
    <div className="fx-panel p-8 text-sm text-muted">Loading booking…</div>
  );
}

function seedCatalog() {
  return {
    doctors: doctorsSeed.map((d) => ({
      ...d,
      specialties: [...d.specialties],
    })) as Doctor[],
    services: servicesSeed.map((s) => ({ ...s })) as Service[],
    source: "seed",
  };
}

async function loadCatalog() {
  if (!isSupabaseConfigured()) {
    return seedCatalog();
  }
  try {
    const catalog = await getCachedCatalog();
    return {
      doctors: catalog.doctors,
      services: catalog.services,
      source: catalog.source,
    };
  } catch {
    return seedCatalog();
  }
}

export default async function BookPage() {
  const catalog = await loadCatalog();

  return (
    <div>
      <PageHero
        eyebrow="Book"
        title={clinic.bookHeadline}
        description={`${clinic.serviceModeLabel}. ${clinic.bookBlurb} Serving ${clinic.city}.`}
      >
        <div className="rounded-2xl border border-signal/25 bg-signal/10 px-4 py-3 text-sm text-lilac">
          {clinic.bookHint}
        </div>
      </PageHero>

      <div className="section-pad">
        <div className="container-narrow max-w-2xl">
          <div className="fx-panel p-4 sm:p-6">
            <Suspense fallback={<BookingFallback />}>
              <BookingWizard
                initialDoctors={catalog.doctors}
                initialServices={catalog.services}
                initialSource={catalog.source}
              />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
}
