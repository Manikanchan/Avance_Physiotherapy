import { NextResponse } from "next/server";
import {
  clinicStartsAt,
  hasDoctorSlotConflict,
} from "@/lib/appointments";
import { clinic, doctorsSeed, servicesSeed } from "@/lib/clinic";
import { sendBookingConfirmationEmail } from "@/lib/email";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";
import { digitsOnly, isValidPhone } from "@/lib/utils";

type Body = {
  serviceId?: string;
  doctorId?: string;
  date?: string;
  time?: string;
  name?: string;
  email?: string;
  phone?: string;
  notes?: string;
};

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Online booking is temporarily unavailable. Please WhatsApp the clinic.",
      },
      { status: 503 },
    );
  }

  let body: Body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const name = body.name?.trim() ?? "";
  const email = body.email?.trim().toLowerCase() ?? "";
  const phone = body.phone?.trim() ?? "";
  const notes = body.notes?.trim() ?? "";
  const date = body.date?.trim() ?? "";
  const time = body.time?.trim() ?? "";

  if (
    !body.serviceId ||
    !body.doctorId ||
    !DATE_RE.test(date) ||
    !TIME_RE.test(time) ||
    name.length < 2 ||
    !email.includes("@") ||
    !isValidPhone(phone)
  ) {
    return NextResponse.json(
      { error: "Please check your details and try again." },
      { status: 400 },
    );
  }

  if (clinic.notesRequired && notes.length < 8) {
    return NextResponse.json(
      { error: `Please fill in: ${clinic.notesLabel}` },
      { status: 400 },
    );
  }

  // Reject clearly past dates (clinic local calendar day)
  const todayIst = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  if (date < todayIst) {
    return NextResponse.json(
      { error: "Please choose a future date." },
      { status: 400 },
    );
  }

  const status = clinic.bookingRequiresConfirmation ? "pending" : "confirmed";
  let doctorName = doctorsSeed.find((d) => d.id === body.doctorId)?.name;
  let serviceName = servicesSeed.find((s) => s.id === body.serviceId)?.name;

  try {
    const admin = createAdminClient();

    const [{ data: doctor }, { data: service }] = await Promise.all([
      admin
        .from("doctors")
        .select("id, name")
        .eq("id", body.doctorId)
        .maybeSingle(),
      admin
        .from("services")
        .select("id, name")
        .eq("id", body.serviceId)
        .maybeSingle(),
    ]);

    if (!doctor || !service) {
      return NextResponse.json(
        { error: "Invalid doctor or service. Refresh the booking page." },
        { status: 400 },
      );
    }

    doctorName = doctor.name;
    serviceName = service.name;

    const startsAt = clinicStartsAt(date, time);

    if (
      await hasDoctorSlotConflict(admin, {
        doctorId: doctor.id,
        date,
        time,
      })
    ) {
      return NextResponse.json(
        {
          error:
            "That time is already booked with this clinician. Please pick another slot.",
        },
        { status: 409 },
      );
    }

    const { data: inserted, error } = await admin
      .from("appointments")
      .insert({
        doctor_id: doctor.id,
        service_id: service.id,
        patient_name: name,
        patient_email: email,
        patient_phone: digitsOnly(phone),
        starts_at: startsAt,
        status,
        notes: notes || null,
      })
      .select("id")
      .single();

    if (error || !inserted) {
      return NextResponse.json(
        { error: error?.message || "Could not save appointment" },
        { status: 500 },
      );
    }

    const bookingId = inserted.id;
    const phoneDigits = digitsOnly(phone);

    const sendAt = new Date(
      new Date(startsAt).getTime() - 24 * 60 * 60 * 1000,
    ).toISOString();
    if (new Date(sendAt).getTime() > Date.now()) {
      const reminderPayload = {
        to: email,
        phone: phoneDigits,
        patientName: name,
        doctorName,
        date,
        time,
      };
      await admin.from("notification_jobs").insert([
        {
          appointment_id: bookingId,
          channel: "email",
          send_at: sendAt,
          status: "pending",
          payload: reminderPayload,
        },
        {
          appointment_id: bookingId,
          channel: "whatsapp_manual",
          send_at: sendAt,
          status: "pending",
          payload: reminderPayload,
        },
      ]);
    }

    const booking = {
      id: bookingId,
      serviceId: body.serviceId,
      doctorId: body.doctorId,
      date,
      time,
      name,
      email,
      phone,
      notes,
      status,
      createdAt: new Date().toISOString(),
    };

    const emailResult = await sendBookingConfirmationEmail({
      to: email,
      patientName: name,
      doctorName: doctorName ?? "your physiotherapist",
      serviceName: serviceName ?? "Physiotherapy",
      date,
      time,
      status,
    });

    if (!emailResult.ok && !emailResult.skipped) {
      console.warn("[book] patient email not sent:", emailResult.reason);
    }

    // Always notify the clinic inbox when email is configured
    await sendBookingConfirmationEmail({
      to: clinic.email,
      patientName: `${name} (${phone})`,
      doctorName: doctorName ?? "Doctor",
      serviceName: serviceName ?? "Service",
      date,
      time,
      status,
    }).catch(() => undefined);

    return NextResponse.json({
      booking,
      persisted: "supabase",
      email: { ok: Boolean(emailResult.ok) },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Could not save appointment",
      },
      { status: 500 },
    );
  }
}
