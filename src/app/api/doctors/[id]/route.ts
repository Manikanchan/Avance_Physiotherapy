import { NextResponse } from "next/server";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Ctx) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const { requireApiRoles } = await import("@/lib/auth-server");
  const auth = await requireApiRoles(["admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }

  const { id } = await context.params;
  let body: {
    active?: boolean;
    name?: string;
    title?: string;
    bio?: string;
    photoUrl?: string | null;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const patch: Record<string, unknown> = {};
  if (typeof body.active === "boolean") patch.active = body.active;
  if (body.name?.trim()) patch.name = body.name.trim();
  if (body.title !== undefined) patch.title = body.title.trim();
  if (body.bio !== undefined) patch.bio = body.bio.trim();
  if (body.photoUrl !== undefined) {
    const url = body.photoUrl?.trim() || null;
    if (url && !/^https?:\/\//i.test(url) && !url.startsWith("/")) {
      return NextResponse.json(
        { error: "Photo must be a full https URL or a site path like /doctors/name.jpg" },
        { status: 400 },
      );
    }
    patch.photo_url = url;
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("doctors")
    .update(patch)
    .eq("id", id)
    .select("id, name, active, photo_url")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, doctor: data });
}
