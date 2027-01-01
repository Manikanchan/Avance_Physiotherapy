import { NextResponse } from "next/server";
import { getTakenSlots } from "@/lib/appointments";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Public: which times are already taken for a doctor on a date. */
export async function GET(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ taken: [] as string[], source: "none" });
  }

  const { searchParams } = new URL(request.url);
  const doctorId = searchParams.get("doctorId")?.trim() ?? "";
  const date = searchParams.get("date")?.trim() ?? "";

  if (!doctorId || !DATE_RE.test(date)) {
    return NextResponse.json(
      { error: "doctorId and date (YYYY-MM-DD) required" },
      { status: 400 },
    );
  }

  try {
    const admin = createAdminClient();
    const taken = await getTakenSlots(admin, doctorId, date);
    return NextResponse.json({ source: "supabase", taken });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Availability check failed",
      },
      { status: 500 },
    );
  }
}
