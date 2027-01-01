import { NextResponse } from "next/server";
import { requireApiRoles } from "@/lib/auth-server";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

type NoteRow = {
  id: string;
  appointment_id: string | null;
  patient_id: string | null;
  author_id: string | null;
  summary: string;
  patient_email: string | null;
  patient_name: string | null;
  created_at: string;
};

async function resolvePatientIdByEmail(
  admin: ReturnType<typeof createAdminClient>,
  email: string,
): Promise<string | null> {
  const normalized = email.trim().toLowerCase();
  if (!normalized.includes("@")) return null;

  // Paginate auth users lightly — clinic scale is small
  for (let page = 1; page <= 10; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({
      page,
      perPage: 200,
    });
    if (error) break;
    const match = data.users.find(
      (u) => u.email?.toLowerCase() === normalized,
    );
    if (match) return match.id;
    if (data.users.length < 200) break;
  }
  return null;
}

function mapNote(
  row: NoteRow,
  authorName?: string | null,
  appointmentLabel?: string | null,
) {
  return {
    id: row.id,
    appointmentId: row.appointment_id,
    patientId: row.patient_id,
    authorId: row.author_id,
    authorName: authorName ?? "Clinician",
    summary: row.summary,
    patientEmail: row.patient_email,
    patientName: row.patient_name,
    appointmentLabel: appointmentLabel ?? null,
    createdAt: row.created_at,
  };
}

export async function GET(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      source: "none",
      notes: [],
      message: "Supabase not configured",
    });
  }

  const auth = await requireApiRoles(["admin", "staff", "doctor", "patient"]);
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const appointmentId = searchParams.get("appointmentId");
  const patientEmailParam = searchParams.get("patientEmail")?.trim().toLowerCase();
  const q = searchParams.get("q")?.trim() ?? "";

  const admin = createAdminClient();
  let query = admin
    .from("visit_notes")
    .select(
      "id, appointment_id, patient_id, author_id, summary, patient_email, patient_name, created_at",
    )
    .order("created_at", { ascending: false });

  if (auth.role === "patient") {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user?.email) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const email = user.email.toLowerCase();
    // Quote email so @ does not break PostgREST or-filters
    query = query.or(
      `patient_id.eq.${user.id},patient_email.eq."${email.replace(/"/g, "")}"`,
    );
  } else {
    if (appointmentId) query = query.eq("appointment_id", appointmentId);
    if (patientEmailParam) {
      query = query.ilike("patient_email", patientEmailParam);
    }
    if (q) {
      const safe = q.replace(/[%(),]/g, " ");
      query = query.or(
        `patient_name.ilike.%${safe}%,patient_email.ilike.%${safe}%,summary.ilike.%${safe}%`,
      );
    }
  }

  const { data, error } = await query.limit(200);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const rows = (data ?? []) as NoteRow[];
  const authorIds = [
    ...new Set(rows.map((r) => r.author_id).filter(Boolean)),
  ] as string[];
  const appointmentIds = [
    ...new Set(rows.map((r) => r.appointment_id).filter(Boolean)),
  ] as string[];

  const authorNames = new Map<string, string>();
  if (authorIds.length) {
    const { data: profiles } = await admin
      .from("profiles")
      .select("id, full_name")
      .in("id", authorIds);
    for (const p of profiles ?? []) {
      if (p.full_name) authorNames.set(p.id, p.full_name);
    }
  }

  const appointmentLabels = new Map<string, string>();
  if (appointmentIds.length) {
    const { data: appts } = await admin
      .from("appointments")
      .select("id, starts_at, services(name), doctors(name)")
      .in("id", appointmentIds);
    for (const a of appts ?? []) {
      const services = a.services as
        | { name?: string }
        | { name?: string }[]
        | null;
      const doctors = a.doctors as
        | { name?: string }
        | { name?: string }[]
        | null;
      const serviceName = Array.isArray(services)
        ? services[0]?.name
        : services?.name;
      const doctorName = Array.isArray(doctors)
        ? doctors[0]?.name
        : doctors?.name;
      const day = a.starts_at
        ? new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
          }).format(new Date(a.starts_at))
        : "";
      appointmentLabels.set(
        a.id,
        [day, serviceName, doctorName ? `with ${doctorName}` : null]
          .filter(Boolean)
          .join(" · "),
      );
    }
  }

  const notes = rows.map((row) =>
    mapNote(
      row,
      row.author_id ? authorNames.get(row.author_id) : null,
      row.appointment_id
        ? appointmentLabels.get(row.appointment_id)
        : null,
    ),
  );

  return NextResponse.json({ source: "supabase", notes });
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase not configured" },
      { status: 503 },
    );
  }

  const auth = await requireApiRoles(["admin", "staff", "doctor"]);
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: {
    appointmentId?: string;
    patientEmail?: string;
    patientName?: string;
    patientId?: string;
    summary?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const summary = body.summary?.trim() ?? "";
  if (summary.length < 8) {
    return NextResponse.json(
      { error: "Write a short clinical review (at least a few words)." },
      { status: 400 },
    );
  }

  const admin = createAdminClient();

  let appointmentId = body.appointmentId?.trim() || null;
  let patientEmail = body.patientEmail?.trim().toLowerCase() || "";
  let patientName = body.patientName?.trim() || "";
  let patientId = body.patientId?.trim() || null;

  if (appointmentId) {
    const { data: appt, error: apptError } = await admin
      .from("appointments")
      .select(
        "id, patient_id, patient_email, patient_name, status",
      )
      .eq("id", appointmentId)
      .maybeSingle();

    if (apptError || !appt) {
      return NextResponse.json(
        { error: "Appointment not found." },
        { status: 404 },
      );
    }

    patientEmail = (appt.patient_email || patientEmail).toLowerCase();
    patientName = appt.patient_name || patientName || "Patient";
    if (appt.patient_id) patientId = appt.patient_id;
  }

  if (!patientEmail.includes("@") && !patientId) {
    return NextResponse.json(
      { error: "Choose a visit or patient email for this review." },
      { status: 400 },
    );
  }

  if (!patientId && patientEmail) {
    patientId = await resolvePatientIdByEmail(admin, patientEmail);
  }

  if (!patientName) patientName = "Patient";

  // Backfill appointment.patient_id when we resolved a profile
  if (appointmentId && patientId) {
    await admin
      .from("appointments")
      .update({ patient_id: patientId })
      .eq("id", appointmentId)
      .is("patient_id", null);
  }

  const { data: inserted, error } = await admin
    .from("visit_notes")
    .insert({
      appointment_id: appointmentId,
      patient_id: patientId,
      author_id: auth.userId,
      summary,
      patient_email: patientEmail || null,
      patient_name: patientName,
    })
    .select(
      "id, appointment_id, patient_id, author_id, summary, patient_email, patient_name, created_at",
    )
    .single();

  if (error || !inserted) {
    return NextResponse.json(
      { error: error?.message || "Could not save review" },
      { status: 500 },
    );
  }

  let authorName = "Clinician";
  const { data: profile } = await admin
    .from("profiles")
    .select("full_name")
    .eq("id", auth.userId)
    .maybeSingle();
  if (profile?.full_name) authorName = profile.full_name;

  return NextResponse.json({
    ok: true,
    note: mapNote(inserted as NoteRow, authorName),
  });
}
