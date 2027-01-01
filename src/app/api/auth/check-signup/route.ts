import { NextResponse } from "next/server";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";

function digits(value: string) {
  return value.replace(/\D/g, "").slice(-10);
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  let body: { email?: string; phone?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const admin = createAdminClient();
  const email = body.email?.trim().toLowerCase();
  const phone = body.phone?.trim();

  if (phone && digits(phone).length === 10) {
    const { data: phoneTaken, error: phoneError } = await admin.rpc(
      "is_phone_registered",
      { p: phone },
    );

    if (phoneError) {
      // Fallback if migration 003 not applied yet
      const { data: rows } = await admin.from("profiles").select("phone");
      const taken = (rows || []).some(
        (row) => row.phone && digits(row.phone) === digits(phone),
      );
      if (taken) {
        return NextResponse.json({
          ok: false,
          field: "phone",
          error: "This phone number is already registered. Please sign in.",
        });
      }
    } else if (phoneTaken) {
      return NextResponse.json({
        ok: false,
        field: "phone",
        error: "This phone number is already registered. Please sign in.",
      });
    }
  }

  if (email?.includes("@")) {
    const { data, error } = await admin.auth.admin.listUsers({
      page: 1,
      perPage: 1000,
    });
    if (!error && data?.users?.some((u) => u.email?.toLowerCase() === email)) {
      return NextResponse.json({
        ok: false,
        field: "email",
        error: "This email is already registered. Please sign in.",
      });
    }
  }

  return NextResponse.json({ ok: true });
}
