import { NextResponse } from "next/server";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: false, reason: "not_configured" });
  }

  let body: { userId?: string; fullName?: string; phone?: string; role?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.userId) {
    return NextResponse.json({ error: "userId required" }, { status: 400 });
  }

  const phone = body.phone?.trim() || null;

  const admin = createAdminClient();
  const { data: existing } = await admin
    .from("profiles")
    .select("id, role")
    .eq("id", body.userId)
    .maybeSingle();

  if (existing) {
    const patch: { full_name?: string; phone?: string } = {};
    if (body.fullName) patch.full_name = body.fullName;
    if (phone) patch.phone = phone;
    if (Object.keys(patch).length) {
      await admin.from("profiles").update(patch).eq("id", body.userId);
    }
    return NextResponse.json({ ok: true, profile: existing });
  }

  const { data, error } = await admin
    .from("profiles")
    .insert({
      id: body.userId,
      full_name: body.fullName || null,
      phone,
      role: "patient",
    })
    .select("id, role")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, profile: data });
}
