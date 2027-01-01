import { CarePath } from "@/components/home/CarePath";
import { ClinicianSpotlight } from "@/components/home/ClinicianSpotlight";
import { ConditionsWeHelp } from "@/components/home/ConditionsWeHelp";
import { Hero } from "@/components/home/Hero";
import { HomeCta } from "@/components/home/HomeCta";
import { HomeServices } from "@/components/home/HomeServices";
import { VisitModes } from "@/components/home/VisitModes";
import { NoticeBoard } from "@/components/notices/NoticeBoard";
import { Reveal } from "@/components/ui/Reveal";
import { getCachedCatalog } from "@/lib/catalog";
import { doctorsSeed, servicesSeed } from "@/lib/clinic";
import { isSupabaseConfigured } from "@/lib/supabase/admin";
import type { Doctor, Service } from "@/types/database";

async function loadHomeCatalog(): Promise<{
  doctors: Doctor[];
  services: Service[];
}> {
  if (!isSupabaseConfigured()) {
    return {
      doctors: doctorsSeed.map((d) => ({
        ...d,
        specialties: [...d.specialties],
      })),
      services: servicesSeed.map((s) => ({ ...s })),
    };
  }
  try {
    const catalog = await getCachedCatalog();
    return {
      doctors: catalog.doctors,
      services: catalog.services,
    };
  } catch {
    return {
      doctors: doctorsSeed.map((d) => ({
        ...d,
        specialties: [...d.specialties],
      })),
      services: servicesSeed.map((s) => ({ ...s })),
    };
  }
}

export default async function HomePage() {
  const { doctors, services } = await loadHomeCatalog();
  const doctor = doctors[0] ?? {
    id: "doc-aarti",
    name: "Dr Aarti Thakur",
    title: "Lead Physiotherapist",
    specialties: ["MSK", "Sports", "Post-op rehab"],
    bio: "",
    active: true,
  };

  return (
    <>
      <Hero photoUrl={doctor.photoUrl} photoAlt={doctor.name} />
      <Reveal>
        <NoticeBoard />
      </Reveal>
      <Reveal delay={80}>
        <CarePath />
      </Reveal>
      <Reveal delay={120}>
        <ConditionsWeHelp />
      </Reveal>
      <Reveal delay={100}>
        <ClinicianSpotlight doctor={doctor} />
      </Reveal>
      <Reveal delay={140}>
        <HomeServices services={services} />
      </Reveal>
      <Reveal delay={100}>
        <VisitModes />
      </Reveal>
      <Reveal delay={160}>
        <HomeCta />
      </Reveal>
    </>
  );
}
