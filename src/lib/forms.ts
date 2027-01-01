import type { FormTemplate } from "@/lib/local-store";
import { clinic } from "@/lib/clinic";

export const formTemplates: FormTemplate[] = [
  {
    id: "form-intake",
    kind: "intake",
    title: "New patient intake",
    description:
      "Share your history before the first visit so we can prepare a focused assessment.",
    fields: [
      {
        id: "chief_complaint",
        label: "What brings you to physiotherapy today?",
        type: "textarea",
        required: true,
      },
      {
        id: "onset",
        label: "When did symptoms start?",
        type: "text",
        required: true,
      },
      {
        id: "pain_scale",
        label: "Pain today (0–10)",
        type: "text",
        required: true,
      },
      {
        id: "medications",
        label: "Current medications / allergies",
        type: "textarea",
      },
      {
        id: "prior_physio",
        label: "Have you had physiotherapy for this before?",
        type: "yesno",
        required: true,
      },
      {
        id: "red_flags",
        label:
          "Any unexplained weight loss, night pain, numbness in saddle area, or loss of bladder/bowel control?",
        type: "yesno",
        required: true,
      },
    ],
  },
  {
    id: "form-consent",
    kind: "consent",
    title: "Treatment consent",
    description: `I consent to physiotherapy assessment and treatment at ${clinic.name}, including manual therapy and therapeutic exercise as clinically indicated. I may ask questions or withdraw consent at any time.`,
    fields: [
      {
        id: "understood",
        label: "I have read and understand the consent information above.",
        type: "checkbox",
        required: true,
      },
      {
        id: "photos_ok",
        label:
          "I allow private clinical progress photos for my care record (not for public use).",
        type: "checkbox",
      },
      {
        id: "whatsapp_ok",
        label: "I agree to appointment updates on WhatsApp / email.",
        type: "checkbox",
      },
    ],
  },
];
