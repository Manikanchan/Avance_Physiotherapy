import { NextResponse } from "next/server";
import { splitStartsAt } from "@/lib/appointments";
import { requireApiRoles } from "@/lib/auth-server";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";
import {
  confirmWhatsAppUrl,
  reminderWhatsAppUrl,
} from "@/lib/whatsapp";

/** Staff/admin: upcoming visits + pending WhatsApp reminder jobs. */
export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ items: [], source: "none" });
  }

  const auth = await requireApiRoles(["admin", "staff"]);
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const now = new Date();
  const horizon = new Date(now.getTime() + 48 * 60 * 60 * 1000).toISOString();

  const [{ data: appointments }, { data: jobs }] = await Promise.all([
    admin
      .from("appointments")
      .select(
        "id, patient_name, patient_email, patient_phone, starts_at, status, doctors(name), services(name)",
      )
      .in("status", ["pending", "confirmed"])
      .gte("starts_at", now.toISOString())
      .lte("starts_at", horizon)
      .order("starts_at", { ascending: true })
      .limit(100),
    admin
      .from("notification_jobs")
      .select("id, appointment_id, send_at, status, payload")
      .eq("channel", "whatsapp_manual")
      .eq("status", "pending")
      .lte("send_at", horizon)
      .order("send_at", { ascending: true })
      .limit(100),
  ]);

  const items = (appointments ?? []).map((row) => {
    const { date, time } = splitStartsAt(row.starts_at);
    const doctors = row.doctors as { name?: string } | { name?: string }[] | null;
    const services = row.services as
      | { name?: string }
      | { name?: string }[]
      | null;
    const doctorName = Array.isArray(doctors)
      ? doctors[0]?.name
      : doctors?.name;
    const serviceName = Array.isArray(services)
      ? services[0]?.name
      : services?.name;

    const base = {
      patientName: row.patient_name,
      date,
      time,
      doctorName: doctorName ?? "your physiotherapist",
      patientPhone: row.patient_phone,
    };

    return {
      id: row.id,
      appointmentId: row.id,
      patientName: row.patient_name,
      patientPhone: row.patient_phone,
      patientEmail: row.patient_email,
      date,
      time,
      status: row.status,
      doctorName: base.doctorName,
      serviceName: serviceName ?? "Physiotherapy",
      startsAt: row.starts_at,
      whatsappRemind: reminderWhatsAppUrl(base),
      whatsappConfirm: confirmWhatsAppUrl({
        ...base,
        serviceName: serviceName ?? undefined,
      }),
      jobDue:
        (jobs ?? []).some(
          (j) =>
            j.appointment_id === row.id &&
            new Date(j.send_at).getTime() <= Date.now(),
        ) || false,
    };
  });

  return NextResponse.json({ source: "supabase", items });
}

/** Mark a WhatsApp reminder job as sent after staff taps WhatsApp. */
export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const auth = await requireApiRoles(["admin", "staff"]);
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { appointmentId?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.appointmentId) {
    return NextResponse.json({ error: "appointmentId required" }, { status: 400 });
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("notification_jobs")
    .update({ status: "sent" })
    .eq("appointment_id", body.appointmentId)
    .eq("channel", "whatsapp_manual")
    .eq("status", "pending");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
