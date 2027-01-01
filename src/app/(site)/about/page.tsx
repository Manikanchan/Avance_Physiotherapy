import type { Metadata } from "next";
import { PageHero } from "@/components/layout/PageHero";
import { Button } from "@/components/ui/Button";
import { clinic } from "@/lib/clinic";

export const metadata: Metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div>
      <PageHero
        eyebrow="About Avance"
        title="Care that meets you where you are"
        description={`${clinic.serviceModeLabel}. Led by ${clinic.doctorPrimary}.`}
      />

      <div className="section-pad">
        <div className="container-narrow max-w-3xl">
          <div className="fx-panel space-y-6 p-6 text-base leading-relaxed text-muted sm:p-8 sm:text-lg">
            <p className="fx-rail">
              {clinic.name} exists to make recovery straightforward: precise
              assessment, honest timelines, and physiotherapy delivered with
              clarity—at home, in clinic, or both as we grow.
            </p>
            <p>
              Led by {clinic.doctorPrimary}, Avance combines hands-on clinical
              care with modern tools—booking, reminders, treatment plans, and
              patient portals—without forcing you to manage complex software.
            </p>
            <p>
              As the practice expands, new doctors can be added from the admin
              console so schedules and patient records scale with the team.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button href="/book">{clinic.bookCta}</Button>
              <Button href="/doctors" variant="secondary">
                Meet {clinic.doctorPrimary}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
