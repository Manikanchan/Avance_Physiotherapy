/** Browser demo persistence until Supabase is connected. */

export const STORE_KEYS = {
  bookings: "ap_bookings",
  exercises: "ap_exercise_assignments",
  library: "ap_exercise_library",
  formSubmissions: "ap_form_submissions",
  treatmentPlans: "ap_treatment_plans",
  progressPhotos: "ap_progress_photos",
  waitlist: "ap_waitlist",
  packages: "ap_packages",
  patientPackages: "ap_patient_packages",
  payments: "ap_payments",
} as const;

export type StoredWaitlistEntry = {
  id: string;
  patientName: string;
  phone: string;
  email?: string;
  preferredDoctorId?: string;
  serviceId?: string;
  preferredDate?: string;
  createdAt: string;
  notifiedAt?: string;
};

export type PackageProduct = {
  id: string;
  name: string;
  totalSessions: number;
  priceInr: number;
  active: boolean;
};

export type OwnedPackage = {
  id: string;
  packageId: string;
  name: string;
  patientLabel: string;
  totalSessions: number;
  remainingSessions: number;
  purchasedAt: string;
  paymentMode: "clinic" | "razorpay" | "demo";
};

export type PaymentRecord = {
  id: string;
  patientLabel: string;
  amountInr: number;
  purpose: string;
  mode: "clinic" | "razorpay" | "demo";
  status: "created" | "paid" | "failed";
  createdAt: string;
};

export type FormKind = "intake" | "consent";

export type FormField = {
  id: string;
  label: string;
  type: "text" | "textarea" | "yesno" | "checkbox";
  required?: boolean;
};

export type FormTemplate = {
  id: string;
  kind: FormKind;
  title: string;
  description: string;
  fields: FormField[];
};

export type FormSubmission = {
  id: string;
  templateId: string;
  kind: FormKind;
  title: string;
  patientLabel: string;
  answers: Record<string, string | boolean>;
  signedName?: string;
  submittedAt: string;
};

export type TreatmentPlan = {
  id: string;
  patientLabel: string;
  title: string;
  goals: string;
  frequency: string;
  durationWeeks: number;
  linkedExercises: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ProgressPhoto = {
  id: string;
  patientLabel: string;
  caption: string;
  takenAt: string;
  fileName: string;
  /** Private demo storage — never expose publicly in production */
  dataUrl: string;
  createdAt: string;
};

export type StoredBooking = {
  id: string;
  serviceId: string;
  doctorId: string;
  date: string;
  time: string;
  name: string;
  email: string;
  phone: string;
  notes?: string;
  status: "pending" | "confirmed";
  createdAt: string;
};

export type StoredExercise = {
  id: string;
  title: string;
  instructions: string;
  /** data URL or remote path — keep small in demo */
  fileName?: string;
  fileDataUrl?: string;
  patientLabel: string;
  assignedAt: string;
};

export type LibraryExercise = {
  id: string;
  title: string;
  instructions: string;
  fileName?: string;
  fileDataUrl?: string;
};

export const defaultLibrary: LibraryExercise[] = [
  {
    id: "lib-bird-dog",
    title: "Bird-dog (core)",
    instructions: "3 sets × 8/side. Slow and controlled. Stop if pain increases.",
  },
  {
    id: "lib-ankle",
    title: "Ankle pumps",
    instructions: "2 minutes hourly while seated. Keep motion pain-free.",
  },
  {
    id: "lib-scap",
    title: "Scapular squeezes",
    instructions: "3 sets × 12. Hold 3 seconds. Soften the neck.",
  },
  {
    id: "lib-bridge",
    title: "Glute bridge",
    instructions: "3 sets × 10. Exhale as you lift. Avoid over-arching lumbar spine.",
  },
];
