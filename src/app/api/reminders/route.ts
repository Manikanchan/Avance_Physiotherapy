import { NextResponse } from "next/server";
import { addHours, isBefore, parseISO } from "date-fns";
import { doctorsSeed } from "@/lib/clinic";
import {
  sendAppointmentReminderEmail,
  isEmailConfigured,
} from "@/lib/email";
import { demoAppointments } from "@/lib/demo-data";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  const auth = request.headers.get("authorization");
  const secret = process.env.CRON_SECRET;

  if (process.env.NODE_ENV === "production" && !secret) {
    return NextResponse.json(
      { error: "CRON_SECRET must be set in production" },
      { status: 503 },
    );
  }

  if (secret && auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (isSupabaseConfigured()) {
    const admin = createAdminClient();
    const nowIso = new Date().toISOString();

    const { data: jobs, error } = await admin
      .from("notification_jobs")
      .select("id, payload, send_at, status")
      .eq("channel", "email")
      .eq("status", "pending")
      .lte("send_at", nowIso)
      .limit(50);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (!isEmailConfigured()) {
      return NextResponse.json({
        ok: true,
        mode: "supabase-demo",
        due: jobs?.length ?? 0,
        processed: 0,
        message: "Jobs found but RESEND_API_KEY missing.",
      });
    }

    const results = [];
    for (const job of jobs ?? []) {
      const payload = (job.payload || {}) as {
        to?: string;
        patientName?: string;
        doctorName?: string;
        date?: string;
        time?: string;
      };
      if (!payload.to) {
        await admin
          .from("notification_jobs")
          .update({ status: "skipped" })
          .eq("id", job.id);
        results.push({ id: job.id, ok: false, reason: "missing to" });
        continue;
      }

      const result = await sendAppointmentReminderEmail({
        to: payload.to,
        patientName: payload.patientName || "there",
        doctorName: payload.doctorName || "your physiotherapist",
        date: payload.date || "",
        time: payload.time || "",
      });

      await admin
        .from("notification_jobs")
        .update({ status: result.ok ? "sent" : "failed" })
        .eq("id", job.id);

      results.push({ id: job.id, ...result });
    }

    return NextResponse.json({
      ok: true,
      mode: "live",
      due: jobs?.length ?? 0,
      processed: results.filter((r) => r.ok).length,
      results,
    });
  }

  // Fallback demo path
  const now = new Date();
  const horizon = addHours(now, 26);
  const due = demoAppointments.filter((a) => {
    if (a.status !== "confirmed" && a.status !== "pending") return false;
    const starts = parseISO(`${a.date}T${a.time}:00`);
    return isBefore(now, starts) && isBefore(starts, horizon);
  });

  return NextResponse.json({
    ok: true,
    mode: "demo",
    due: due.length,
    processed: 0,
    message: "Supabase not configured for reminder jobs.",
    appointments: due.map((a) => ({
      id: a.id,
      patient: a.patientName,
      doctor: doctorsSeed.find((d) => d.id === a.doctorId)?.name,
      when: `${a.date} ${a.time}`,
    })),
  });
}
