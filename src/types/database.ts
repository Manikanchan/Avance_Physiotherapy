export type UserRole = "admin" | "staff" | "doctor" | "patient";

export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "no_show";

export type Doctor = {
  id: string;
  name: string;
  title: string;
  specialties: string[];
  bio: string;
  active: boolean;
  photoUrl?: string | null;
};

export type Service = {
  id: string;
  name: string;
  durationMin: number;
  description: string;
  priceInr: number;
};

export type Appointment = {
  id: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  doctorId: string;
  serviceId: string;
  date: string;
  time: string;
  status: AppointmentStatus;
  notes?: string;
};

export type VisitNote = {
  id: string;
  appointmentId?: string | null;
  patientId?: string | null;
  authorId?: string | null;
  authorName?: string;
  summary: string;
  patientEmail?: string | null;
  patientName?: string | null;
  createdAt: string;
};

export type ExerciseAssignment = {
  id: string;
  title: string;
  instructions: string;
  fileUrl?: string;
  assignedAt: string;
};

export type WaitlistEntry = {
  id: string;
  patientName: string;
  phone: string;
  preferredDoctorId?: string;
  serviceId?: string;
  preferredDate?: string;
  createdAt: string;
};

export type PatientPackage = {
  id: string;
  name: string;
  totalSessions: number;
  remainingSessions: number;
};

export type TreatmentPlanRecord = {
  id: string;
  patientId: string;
  doctorId?: string;
  title: string;
  goals: string;
  active: boolean;
};

export type ProgressPhotoRecord = {
  id: string;
  patientId: string;
  storagePath: string;
  caption?: string;
  takenAt?: string;
};
