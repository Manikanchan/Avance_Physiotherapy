import { NextResponse } from "next/server";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";

function digits(value: string) {
  return value.replace(/\D/g, "").slice(-10);
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  let body: { phone?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const phone = body.phone?.trim() || "";
  const needle = digits(phone);
  if (needle.length !== 10) {
    return NextResponse.json(
      { error: "Enter a valid 10-digit phone number." },
      { status: 400 },
    );
  }

  const admin = createAdminClient();

  // Prefer RPC when migration 003 is applied
  const { data: profiles, error } = await admin
    .from("profiles")
    .select("id, phone");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const match = (profiles || []).find(
    (row) => row.phone && digits(row.phone) === needle,
  );

  if (!match) {
    return NextResponse.json(
      { error: "No account found for this phone number." },
      { status: 404 },
    );
  }

  const { data: userData, error: userError } =
    await admin.auth.admin.getUserById(match.id);

  if (userError || !userData.user?.email) {
    return NextResponse.json(
      { error: "Could not resolve this account. Try signing in with email." },
      { status: 404 },
    );
  }

  return NextResponse.json({ ok: true, email: userData.user.email });
}
