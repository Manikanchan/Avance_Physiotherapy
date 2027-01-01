import { Suspense } from "react";
import { ProgressPhotos } from "@/components/care/ProgressPhotos";

export default function PatientPhotosPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading photos…</p>}>
      <ProgressPhotos mode="patient" />
    </Suspense>
  );
}
