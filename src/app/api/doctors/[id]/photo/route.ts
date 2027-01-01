import { NextResponse } from "next/server";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";

type Ctx = { params: Promise<{ id: string }> };

const ALLOWED = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const MAX_BYTES = 5 * 1024 * 1024;

async function ensureDoctorPhotosBucket(
  admin: ReturnType<typeof createAdminClient>,
) {
  const { data: buckets } = await admin.storage.listBuckets();
  if (buckets?.some((b) => b.id === "doctor-photos")) return;

  await admin.storage.createBucket("doctor-photos", {
    public: true,
    fileSizeLimit: MAX_BYTES,
    allowedMimeTypes: [...ALLOWED],
  });
}

export async function POST(request: Request, context: Ctx) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase not configured" },
      { status: 503 },
    );
  }

  const { requireApiRoles } = await import("@/lib/auth-server");
  const auth = await requireApiRoles(["admin"]);
  if (!auth.ok) {
    return NextResponse.json({ error: "Admin only" }, { status: 403 });
  }

  const { id } = await context.params;
  const admin = createAdminClient();

  const { data: doctor, error: doctorError } = await admin
    .from("doctors")
    .select("id, name")
    .eq("id", id)
    .maybeSingle();

  if (doctorError || !doctor) {
    return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload" }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Choose a photo file" }, { status: 400 });
  }

  if (!ALLOWED.has(file.type)) {
    return NextResponse.json(
      { error: "Use a JPG, PNG, WebP, or GIF image." },
      { status: 400 },
    );
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Photo must be under 5MB." },
      { status: 400 },
    );
  }

  await ensureDoctorPhotosBucket(admin);

  const ext =
    file.type === "image/png"
      ? "png"
      : file.type === "image/webp"
        ? "webp"
        : file.type === "image/gif"
          ? "gif"
          : "jpg";

  const path = `${id}/${Date.now()}.${ext}`;
  const bytes = Buffer.from(await file.arrayBuffer());

  const { error: uploadError } = await admin.storage
    .from("doctor-photos")
    .upload(path, bytes, {
      contentType: file.type,
      upsert: true,
    });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const { data: publicData } = admin.storage
    .from("doctor-photos")
    .getPublicUrl(path);

  const photoUrl = publicData.publicUrl;

  const { error: updateError } = await admin
    .from("doctors")
    .update({ photo_url: photoUrl })
    .eq("id", id);

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    photoUrl,
    doctor: { id: doctor.id, name: doctor.name },
  });
}
