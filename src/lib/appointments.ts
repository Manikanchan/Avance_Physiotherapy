import type { AppointmentStatus } from "@/types/database";
import type { SupabaseClient } from "@supabase/supabase-js";

export type AppointmentRow = {
  id: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  doctorId: string;
  doctorName: string;
  serviceId: string;
  serviceName: string;
  date: string;
  time: string;
  status: AppointmentStatus;
  notes?: string | null;
  startsAt: string;
  createdAt: string;
};

/** Clinic-local wall clock as timestamptz (+05:30). */
export function clinicStartsAt(date: string, time: string) {
  return `${date}T${time}:00+05:30`;
}

/** Format timestamptz for clinic display (IST). */
export function splitStartsAt(startsAt: string) {
  const d = new Date(startsAt);
  const date = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
  return { date, time };
}

const BLOCKING: AppointmentStatus[] = ["pending", "confirmed"];

/**
 * True if the doctor already has a pending/confirmed visit at this slot.
 * Optional excludeId for updates/reschedules.
 */
export async function hasDoctorSlotConflict(
  admin: SupabaseClient,
  input: {
    doctorId: string;
    date: string;
    time: string;
    excludeId?: string;
  },
) {
  const startsAt = clinicStartsAt(input.date, input.time);
  let query = admin
    .from("appointments")
    .select("id")
    .eq("doctor_id", input.doctorId)
    .eq("starts_at", startsAt)
    .in("status", BLOCKING)
    .limit(1);

  if (input.excludeId) {
    query = query.neq("id", input.excludeId);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return Boolean(data?.length);
}

/** Booked times for a doctor on a date (pending + confirmed). */
export async function getTakenSlots(
  admin: SupabaseClient,
  doctorId: string,
  date: string,
) {
  const dayStart = clinicStartsAt(date, "00:00");
  const dayEnd = clinicStartsAt(date, "23:59");

  const { data, error } = await admin
    .from("appointments")
    .select("starts_at, status")
    .eq("doctor_id", doctorId)
    .gte("starts_at", dayStart)
    .lte("starts_at", dayEnd)
    .in("status", BLOCKING);

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => splitStartsAt(row.starts_at).time);
}
