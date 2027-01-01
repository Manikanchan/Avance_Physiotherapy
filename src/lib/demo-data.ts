import type {
  Appointment,
  ExerciseAssignment,
  PatientPackage,
  WaitlistEntry,
} from "@/types/database";

export const demoAppointments: Appointment[] = [
  {
    id: "apt-1",
    patientName: "Riya Sharma",
    patientEmail: "riya@example.com",
    patientPhone: "9876500001",
    doctorId: "doc-aarti",
    serviceId: "svc-session",
    date: "2026-12-29",
    time: "11:00",
    status: "pending",
  },
  {
    id: "apt-2",
    patientName: "Demo Patient",
    patientEmail: "patient@example.com",
    patientPhone: "9876500002",
    doctorId: "doc-aarti",
    serviceId: "svc-assessment",
    date: "2026-12-30",
    time: "10:00",
    status: "confirmed",
  },
  {
    id: "apt-3",
    patientName: "Demo Patient",
    patientEmail: "patient@example.com",
    patientPhone: "9876500002",
    doctorId: "doc-aarti",
    serviceId: "svc-session",
    date: "2026-12-20",
    time: "15:00",
    status: "completed",
    notes: "Improved lumbar mobility. Continue core activation drills.",
  },
];

export const demoExercises: ExerciseAssignment[] = [
  {
    id: "ex-1",
    title: "Bird-dog (core)",
    instructions: "3 sets × 8/side. Slow and controlled. Stop if pain increases.",
    assignedAt: "2026-12-20",
  },
  {
    id: "ex-2",
    title: "Ankle pumps PDF",
    instructions: "See attached sheet. 2 minutes hourly while seated.",
    fileUrl: "#",
    assignedAt: "2026-12-20",
  },
];

export const demoWaitlist: WaitlistEntry[] = [
  {
    id: "wl-1",
    patientName: "Aman Verma",
    phone: "9876500099",
    preferredDoctorId: "doc-aarti",
    serviceId: "svc-session",
    preferredDate: "2026-12-29",
    createdAt: "2026-12-27",
  },
];

export const demoPackage: PatientPackage = {
  id: "pkg-1",
  name: "10-session MSK pack",
  totalSessions: 10,
  remainingSessions: 7,
};

export const demoVisitHistory = [
  {
    id: "v1",
    date: "2026-12-20",
    summary: "Session completed — lumbar mobility improved; home program issued.",
  },
  {
    id: "v2",
    date: "2026-12-12",
    summary: "Initial assessment — mechanical LBP, no red flags.",
  },
];
