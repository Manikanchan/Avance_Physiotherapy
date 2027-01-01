import { NextResponse } from "next/server";
import { clinic } from "@/lib/clinic";
import { isEmailConfigured } from "@/lib/email";
import { isSupabaseConfigured } from "@/lib/supabase/admin";

export async function GET() {
  const supabase = isSupabaseConfigured();
  const email = isEmailConfigured();

  const ready = supabase && Boolean(process.env.CRON_SECRET);

  return NextResponse.json({
    ok: true,
    ready,
    service: "avance-physiotherapy",
    mode: process.env.NODE_ENV,
    serviceMode: clinic.serviceMode,
    bookCta: clinic.bookCta,
    checks: {
      supabase,
      resend: email,
      cronSecret: Boolean(process.env.CRON_SECRET),
      siteUrl: Boolean(process.env.NEXT_PUBLIC_SITE_URL),
      googlePlaces: Boolean(process.env.GOOGLE_PLACES_API_KEY),
      demoPortalsOff: process.env.NEXT_PUBLIC_ENABLE_DEMO_PORTALS !== "true",
    },
    timestamp: new Date().toISOString(),
  });
}
