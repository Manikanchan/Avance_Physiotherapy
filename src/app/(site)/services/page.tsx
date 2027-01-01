import type { Metadata } from "next";
import { ServicesDirectory } from "@/components/catalog/ServicesDirectory";
import { PageHero } from "@/components/layout/PageHero";
import { getCachedCatalog } from "@/lib/catalog";
import { clinic, servicesSeed } from "@/lib/clinic";
import { isSupabaseConfigured } from "@/lib/supabase/admin";
import type { Service } from "@/types/database";

export const metadata: Metadata = { title: "Services" };

function seedServices(): Service[] {
  return servicesSeed.map((s) => ({ ...s }));
}

async function loadServices() {
  if (!isSupabaseConfigured()) return seedServices();
  try {
    const catalog = await getCachedCatalog();
    return catalog.services;
  } catch {
    return seedServices();
  }
}

export default async function ServicesPage() {
  const services = await loadServices();

  return (
    <div>
      <PageHero
        eyebrow="Services"
        title={clinic.servicesHeadline}
        description={clinic.servicesBlurb}
      />
      <div className="section-pad">
        <div className="container-narrow">
          <div className="fx-panel p-4 sm:p-6">
            <ServicesDirectory initialServices={services} />
          </div>
        </div>
      </div>
    </div>
  );
}
