import { NextResponse } from "next/server";
import { splitStartsAt } from "@/lib/appointments";
import { requireApiRoles } from "@/lib/auth-server";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      source: "none",
      appointments: [],
      message: "Supabase not configured",
    });
  }

  const auth = await requireApiRoles(["admin", "staff", "doctor", "patient"]);
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  let email = searchParams.get("email");
  const doctorId = searchParams.get("doctorId");
  const status = searchParams.get("status");
  const q = searchParams.get("q")?.trim() ?? "";
  const phone = searchParams.get("phone")?.trim() ?? "";

  // Patients may only see their own appointments
  if (auth.role === "patient") {
    const supabase = await (await import("@/lib/supabase/server")).createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user?.email) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (email && email.toLowerCase() !== user.email.toLowerCase()) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    email = user.email;
    if (doctorId || q || phone) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  const admin = createAdminClient();
  let query = admin
    .from("appointments")
    .select(
      "id, patient_name, patient_email, patient_phone, doctor_id, service_id, starts_at, status, notes, created_at, doctors(name), services(name)",
    )
    .order("starts_at", { ascending: false });

  if (email) query = query.eq("patient_email", email);
  if (phone) query = query.eq("patient_phone", phone.replace(/\D/g, ""));
  if (doctorId) query = query.eq("doctor_id", doctorId);
  if (status) query = query.eq("status", status);
  if (q && (auth.role === "admin" || auth.role === "staff" || auth.role === "doctor")) {
    // PostgREST or-filter across name / email / phone
    const safe = q.replace(/[%(),]/g, " ");
    query = query.or(
      `patient_name.ilike.%${safe}%,patient_email.ilike.%${safe}%,patient_phone.ilike.%${safe}%`,
    );
  }

  const { data, error } = await query.limit(500);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const appointments = (data ?? []).map((row) => {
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

    return {
      id: row.id,
      patientName: row.patient_name,
      patientEmail: row.patient_email,
      patientPhone: row.patient_phone,
      doctorId: row.doctor_id,
      doctorName: doctorName ?? "Doctor",
      serviceId: row.service_id,
      serviceName: serviceName ?? "Service",
      date,
      time,
      status: row.status,
      notes: row.notes,
      startsAt: row.starts_at,
      createdAt: row.created_at,
    };
  });

  return NextResponse.json({ source: "supabase", appointments });
}
