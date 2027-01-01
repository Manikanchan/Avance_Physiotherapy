import { Resend } from "resend";
import { clinic } from "@/lib/clinic";

export function isEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY);
}

function getResend() {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

function fromAddress() {
  const configured =
    process.env.RESEND_FROM_EMAIL ??
    "Avance Physiotherapy <onboarding@resend.dev>";
  // Resend cannot send from gmail.com / yahoo / etc. — only verified domains
  // or their test address onboarding@resend.dev
  if (/@(gmail|googlemail|yahoo|outlook|hotmail)\.com>/i.test(configured)) {
    return "Avance Physiotherapy <onboarding@resend.dev>";
  }
  return configured;
}

/** Map Resend/API errors to safe patient-facing copy. */
export function publicEmailMessage(result: {
  ok: boolean;
  skipped?: boolean;
  reason?: string;
}) {
  if (result.ok) {
    return "Confirmation email sent.";
  }
  if (result.skipped) {
    return "We’ll confirm by WhatsApp or phone shortly.";
  }
  const reason = (result.reason || "").toLowerCase();
  if (
    reason.includes("testing emails") ||
    reason.includes("verify a domain") ||
    reason.includes("only send")
  ) {
    return "Booking saved. Email delivery needs a verified domain — we’ll confirm on WhatsApp.";
  }
  return "Booking saved. We’ll confirm by WhatsApp or phone shortly.";
}

function normalizeSendError(message: string) {
  const lower = message.toLowerCase();
  if (
    lower.includes("testing emails") ||
    lower.includes("verify a domain") ||
    lower.includes("only send")
  ) {
    return "resend_domain_unverified";
  }
  return message;
}

export async function sendBookingConfirmationEmail(input: {
  to: string;
  patientName: string;
  doctorName: string;
  serviceName: string;
  date: string;
  time: string;
  status: "pending" | "confirmed";
}) {
  const resend = getResend();
  if (!resend) {
    return { ok: false as const, skipped: true as const, reason: "RESEND_API_KEY missing" };
  }

  const statusLine =
    input.status === "pending"
      ? "We have received your request and will confirm shortly."
      : "Your appointment is confirmed.";

  const { error } = await resend.emails.send({
    from: fromAddress(),
    to: input.to,
    subject: `Avance Physiotherapy — appointment ${input.status}`,
    text: [
      `Hi ${input.patientName},`,
      "",
      statusLine,
      "",
      `Service: ${input.serviceName}`,
      `Doctor: ${input.doctorName}`,
      `When: ${input.date} at ${input.time} (${clinic.timezone})`,
      "",
      `Clinic: ${clinic.address}, ${clinic.city}`,
      `Phone: ${clinic.phoneDisplay}`,
      `Email: ${clinic.email}`,
      "",
      "— Avance Physiotherapy (AP)",
    ].join("\n"),
  });

  if (error) {
    return {
      ok: false as const,
      skipped: false as const,
      reason: normalizeSendError(error.message),
    };
  }
  return { ok: true as const, skipped: false as const };
}

export async function sendAppointmentReminderEmail(input: {
  to: string;
  patientName: string;
  doctorName: string;
  date: string;
  time: string;
}) {
  const resend = getResend();
  if (!resend) {
    return { ok: false as const, skipped: true as const, reason: "RESEND_API_KEY missing" };
  }

  const { error } = await resend.emails.send({
    from: fromAddress(),
    to: input.to,
    subject: `Reminder: Avance Physiotherapy on ${input.date}`,
    text: [
      `Hi ${input.patientName},`,
      "",
      `Friendly reminder: your appointment with ${input.doctorName} is on ${input.date} at ${input.time}.`,
      "",
      `Need to reschedule? Reply to this email or WhatsApp ${clinic.phoneDisplay}.`,
      "",
      "— Avance Physiotherapy (AP)",
    ].join("\n"),
  });

  if (error) {
    return {
      ok: false as const,
      skipped: false as const,
      reason: normalizeSendError(error.message),
    };
  }
  return { ok: true as const, skipped: false as const };
}

export async function sendPasswordResetEmail(input: {
  to: string;
  resetUrl: string;
  patientName?: string;
}) {
  const resend = getResend();
  if (!resend) {
    return {
      ok: false as const,
      skipped: true as const,
      reason: "RESEND_API_KEY missing",
    };
  }

  const name = input.patientName?.trim() || "there";
  const { error } = await resend.emails.send({
    from: fromAddress(),
    to: input.to,
    subject: "Reset your Avance Physiotherapy password",
    text: [
      `Hi ${name},`,
      "",
      "We received a request to reset your Avance Physiotherapy password.",
      "Open this link to choose a new password (valid for a limited time):",
      "",
      input.resetUrl,
      "",
      "If you did not request this, you can ignore this email.",
      "",
      `Need help? WhatsApp ${clinic.phoneDisplay} or email ${clinic.email}.`,
      "",
      "— Avance Physiotherapy (AP)",
    ].join("\n"),
    html: [
      `<p>Hi ${escapeHtml(name)},</p>`,
      `<p>We received a request to reset your Avance Physiotherapy password.</p>`,
      `<p><a href="${escapeHtml(input.resetUrl)}" style="display:inline-block;padding:12px 20px;background:#6b2fb5;color:#fff;border-radius:999px;text-decoration:none;font-weight:600">Set new password</a></p>`,
      `<p style="color:#655978;font-size:13px">Or copy this link:<br/>${escapeHtml(input.resetUrl)}</p>`,
      `<p style="color:#655978;font-size:13px">If you did not request this, ignore this email.</p>`,
      `<p>— Avance Physiotherapy (AP)</p>`,
    ].join(""),
  });

  if (error) {
    return {
      ok: false as const,
      skipped: false as const,
      reason: normalizeSendError(error.message),
    };
  }
  return { ok: true as const, skipped: false as const };
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendWaitlistOfferEmail(input: {
  to: string;
  patientName: string;
  date: string;
  time: string;
  doctorName: string;
}) {
  const resend = getResend();
  if (!resend) {
    return { ok: false as const, skipped: true as const, reason: "RESEND_API_KEY missing" };
  }

  const { error } = await resend.emails.send({
    from: fromAddress(),
    to: input.to,
    subject: `Slot opened at Avance Physiotherapy — ${input.date}`,
    text: [
      `Hi ${input.patientName},`,
      "",
      `A slot opened with ${input.doctorName} on ${input.date} at ${input.time}.`,
      "Reply to this email or WhatsApp us to claim it.",
      "",
      `WhatsApp: ${clinic.phoneDisplay}`,
      "",
      "— Avance Physiotherapy (AP)",
    ].join("\n"),
  });

  if (error) {
    return {
      ok: false as const,
      skipped: false as const,
      reason: normalizeSendError(error.message),
    };
  }
  return { ok: true as const, skipped: false as const };
}
