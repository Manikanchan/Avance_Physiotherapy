import { NextResponse } from "next/server";
import { getCachedCatalog } from "@/lib/catalog";
import { doctorsSeed, servicesSeed } from "@/lib/clinic";
import { isSupabaseConfigured } from "@/lib/supabase/admin";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        source: "seed",
        doctors: doctorsSeed,
        services: servicesSeed,
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      },
    );
  }

  try {
    const catalog = await getCachedCatalog();
    return NextResponse.json(catalog, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        source: "error",
        doctors: [],
        services: [],
        error:
          err instanceof Error
            ? err.message
            : "Could not load doctors and services",
      },
      { status: 503 },
    );
  }
}
