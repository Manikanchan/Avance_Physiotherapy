import { NextResponse } from "next/server";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ doctors: [], source: "none" });
  }
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("doctors")
    .select("id, name, title, specialties, bio, active, photo_url, created_at")
    .order("created_at", { ascending: true });
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({
    source: "supabase",
    doctors: (data ?? []).map((d) => ({
      id: d.id,
      name: d.name,
      title: d.title ?? "",
      specialties: d.specialties ?? [],
      bio: d.bio ?? "",
      active: d.active,
      photoUrl: d.photo_url,
    })),
  });
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const { requireApiRoles } = await import("@/lib/auth-server");
  const auth = await requireApiRoles(["admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }

  let body: {
    name?: string;
    title?: string;
    bio?: string;
    specialties?: string;
    active?: boolean;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.name?.trim()) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  const specialties = (body.specialties || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("doctors")
    .insert({
      name: body.name.trim(),
      title: body.title?.trim() || "Physiotherapist",
      bio: body.bio?.trim() || null,
      specialties,
      active: body.active !== false,
    })
    .select("id, name, title, specialties, bio, active")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, doctor: data });
}
