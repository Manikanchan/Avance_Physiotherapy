import { clinic } from "./clinic";
import { digitsOnly } from "./utils";

/** Normalize to wa.me country code form (default India 91). */
export function whatsappPhone(raw: string, defaultCountry = "91") {
  let digits = digitsOnly(raw);
  if (digits.length === 10) digits = `${defaultCountry}${digits}`;
  if (digits.length === 11 && digits.startsWith("0")) {
    digits = `${defaultCountry}${digits.slice(1)}`;
  }
  return digits;
}

export function whatsappUrl(message?: string, toPhone?: string) {
  const text = encodeURIComponent(
    message ??
      `Hi Avance Physiotherapy, I'd like to enquire about an appointment with ${clinic.doctorPrimary}.`,
  );
  const phone = toPhone ? whatsappPhone(toPhone) : clinic.whatsapp;
  return `https://wa.me/${phone}?text=${text}`;
}

export function confirmWhatsAppMessage(params: {
  patientName: string;
  date: string;
  time: string;
  doctorName: string;
  serviceName?: string;
}) {
  const service = params.serviceName ? ` (${params.serviceName})` : "";
  return `Hi ${params.patientName}, your appointment at Avance Physiotherapy${service} with ${params.doctorName} is confirmed for ${params.date} at ${params.time}. See you then — reply here if you need to reschedule.`;
}

export function reminderWhatsAppMessage(params: {
  patientName: string;
  date: string;
  time: string;
  doctorName: string;
}) {
  return `Hi ${params.patientName}, reminder from Avance Physiotherapy: your appointment with ${params.doctorName} is tomorrow (${params.date}) at ${params.time}. Reply if you need to reschedule.`;
}

export function confirmWhatsAppUrl(params: {
  patientName: string;
  date: string;
  time: string;
  doctorName: string;
  serviceName?: string;
  patientPhone: string;
}) {
  return whatsappUrl(confirmWhatsAppMessage(params), params.patientPhone);
}

export function reminderWhatsAppUrl(params: {
  patientName: string;
  date: string;
  time: string;
  doctorName: string;
  patientPhone?: string;
}) {
  return whatsappUrl(
    reminderWhatsAppMessage(params),
    params.patientPhone,
  );
}
