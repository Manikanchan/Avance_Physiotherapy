/** Clinic config — edit these or override via env. */

export type ClinicNotice = {
  id: string;
  title: string;
  body: string;
  tone: "info" | "important";
  active: boolean;
};

/**
 * Switch site-wide copy (services page, book button, notice, hero).
 * Or set NEXT_PUBLIC_SERVICE_MODE=home|clinic|both on Vercel (overrides this).
 *
 * - home   → home visits only
 * - clinic → clinic appointments only
 * - both   → clinic + home
 */
export type ServiceMode = "home" | "clinic" | "both";

/** ← change this one line when clinic opens */
const DEFAULT_SERVICE_MODE: ServiceMode = "both";

const envMode = process.env.NEXT_PUBLIC_SERVICE_MODE?.trim() as
  | ServiceMode
  | undefined;

const serviceMode: ServiceMode =
  envMode === "clinic" || envMode === "both" || envMode === "home"
    ? envMode
    : DEFAULT_SERVICE_MODE;

const modeCopy = {
  home: {
    serviceModeLabel: "Home physiotherapy only",
    bookCta: "Book appointment",
    bookHeadline: "Request a home physiotherapy visit",
    bookBlurb:
      "Share your details and preferred slot — we confirm before visiting your home.",
    bookHint:
      "Please include your full home address in the notes field so we can plan the visit.",
    notesLabel: "Home address & notes",
    notesPlaceholder: "Full home address, landmark, and any access notes",
    notesRequired: true,
    payNote:
      "Payment is collected at the visit unless you arrange otherwise. We confirm before coming to your home.",
    heroSupport: "Book online, we come to you.",
    hoursLabel: "Home visits",
    areaLabel: "Home visits near",
    servicesHeadline: "Home physiotherapy services",
    servicesBlurb:
      "Only home visits are available currently. Book online and we confirm before coming to your address.",
    doctorsHeadline: "Home-care clinicians",
    doctorsBlurb:
      "Our physiotherapists visit you at home for assessment and treatment.",
    noticeTitle: "Service update",
    noticeBody:
      "Only home physiotherapy is available currently. We visit you at home in and around Devarachikannahalli, Bengaluru. Clinic walk-ins are paused for now.",
    noticeActive: false,
  },
  clinic: {
    serviceModeLabel: "Clinic appointments available",
    bookCta: "Book appointment",
    bookHeadline: "Book a clinic appointment",
    bookBlurb:
      "Share your details and preferred slot — we confirm before your clinic visit.",
    bookHint:
      "Add any symptoms or preferences in the notes field (optional).",
    notesLabel: "Notes (optional)",
    notesPlaceholder: "Symptoms, preferences, or questions",
    notesRequired: false,
    payNote:
      "Payment is collected at the clinic unless you arrange otherwise. We confirm before your visit.",
    heroSupport: "Book online for a clinic visit.",
    hoursLabel: "Clinic hours",
    areaLabel: "Clinic at",
    servicesHeadline: "Clinic physiotherapy services",
    servicesBlurb:
      "Clinic appointments are available. Book online and we confirm before your visit.",
    doctorsHeadline: "Our clinicians",
    doctorsBlurb:
      "Meet the physiotherapists who care for you at the clinic.",
    noticeTitle: "Clinic open",
    noticeBody:
      "Clinic appointments are available. Visit us at the clinic for physiotherapy care.",
    noticeActive: true,
  },
  both: {
    serviceModeLabel: "Clinic & home physiotherapy",
    bookCta: "Book appointment",
    bookHeadline: "Book a physiotherapy appointment",
    bookBlurb:
      "Choose clinic or home care in your notes. We confirm before your visit.",
    bookHint:
      "Tell us if you prefer a clinic visit or a home visit, and include your address for home care.",
    notesLabel: "Visit type, address & notes",
    notesPlaceholder:
      "Clinic or home? If home, full address and landmark. Any other notes.",
    notesRequired: true,
    payNote:
      "Payment is collected at the visit unless you arrange otherwise. We confirm before your appointment.",
    heroSupport: "Clinic visits and home care — book online.",
    hoursLabel: "Hours",
    areaLabel: "Serving",
    servicesHeadline: "Physiotherapy services",
    servicesBlurb:
      "Clinic and home physiotherapy are available. Book online and tell us your preference.",
    doctorsHeadline: "Our clinicians",
    doctorsBlurb:
      "Experienced physiotherapists for clinic visits and home care.",
    noticeTitle: "Service update",
    noticeBody:
      "Clinic appointments and home physiotherapy are both available. Book online and tell us your preference.",
    noticeActive: false,
  },
}[serviceMode];

export const clinic = {
  name: "Avance Physiotherapy",
  shortName: "AP",
  tagline: "Move better. Live stronger.",
  doctorPrimary: "Dr Aarti Thakur",
  email:
    process.env.NEXT_PUBLIC_CLINIC_EMAIL ?? "avancephysiotherapy@gmail.com",
  whatsapp: process.env.NEXT_PUBLIC_CLINIC_WHATSAPP ?? "919971337916",
  phoneDisplay:
    process.env.NEXT_PUBLIC_CLINIC_PHONE_DISPLAY ?? "+91 99713 37916",
  address:
    process.env.NEXT_PUBLIC_CLINIC_ADDRESS ??
    "BTM 4th Stage, Royal Shelters, Stage 4, Bommanahalli",
  city:
    process.env.NEXT_PUBLIC_CLINIC_CITY ?? "Bengaluru, Karnataka 560114",
  /** Google Maps Place ID for reviews + write-a-review links */
  googlePlaceId:
    process.env.NEXT_PUBLIC_GOOGLE_PLACE_ID?.trim() ||
    "ChIJuXw5t3AVrjsRarS570IpBw0",
  timezone: "Asia/Kolkata",
  serviceMode,
  ...modeCopy,
  hours: [
    { day: "Monday – Sunday", time: "9:00 AM – 9:00 PM" },
  ],
  bookingRequiresConfirmation: true,
  payAtClinicDefault: true,
  /** Show unauthenticated portal shortcuts on /login (keep false in production). */
  enableDemoPortals:
    process.env.NEXT_PUBLIC_ENABLE_DEMO_PORTALS === "true",
} as const;

/**
 * Notice board items. Driven by serviceMode; override body with
 * NEXT_PUBLIC_CLINIC_NOTICE. Set noticeActive false in modeCopy to hide.
 */
export const notices: ClinicNotice[] = [
  {
    id: `mode-${serviceMode}`,
    title: clinic.noticeTitle,
    body:
      process.env.NEXT_PUBLIC_CLINIC_NOTICE?.trim() || clinic.noticeBody,
    tone: "important",
    active: clinic.noticeActive,
  },
];

export function activeNotices() {
  return notices.filter((n) => n.active);
}

export const servicesSeed = [
  {
    id: "svc-home-assessment",
    name: "Home Initial Assessment",
    durationMin: 45,
    description:
      "In-home evaluation, diagnosis discussion, and a personalised recovery plan.",
    priceInr: 800,
  },
  {
    id: "svc-home-session",
    name: "Home Physiotherapy Session",
    durationMin: 40,
    description:
      "Hands-on therapy and guided exercises at your home, with clear follow-up.",
    priceInr: 600,
  },
  {
    id: "svc-home-sports",
    name: "Home Sports Rehab",
    durationMin: 45,
    description:
      "Return-to-sport protocols delivered at home for active adults and athletes.",
    priceInr: 900,
  },
  {
    id: "svc-home-neuro",
    name: "Home Neuro / Geriatric Care",
    durationMin: 45,
    description:
      "Balance, mobility, and neurological support in the comfort of home.",
    priceInr: 700,
  },
] as const;

export const doctorsSeed = [
  {
    id: "doc-aarti",
    name: "Dr Aarti Thakur",
    title: "Lead Physiotherapist",
    specialties: ["Home care", "MSK", "Sports", "Post-op rehab"],
    bio: "Dr Aarti Thakur leads Avance with a patient-first approach—precise assessment, clear plans, and physiotherapy that comes to your home.",
    active: true,
  },
] as const;
