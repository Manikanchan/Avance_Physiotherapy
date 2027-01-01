import { connection } from "next/server";
import { redirect } from "next/navigation";
import { canAccessPortal, isUserRole, roleHome } from "@/lib/auth";
import type { UserRole } from "@/types/database";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, isSupabaseConfigured } from "@/lib/supabase/admin";

export async function getSessionRole(): Promise<{
  userId: string | null;
  role: UserRole | null;
}> {
  if (!isSupabaseConfigured()) {
    return { userId: null, role: null };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { userId: null, role: null };

    // Prefer user-scoped read; fall back to service role if RLS blocks it
    let roleValue: string | null | undefined;
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();
    roleValue = profile?.role;

    if (!roleValue) {
      const admin = createAdminClient();
      const { data: adminProfile } = await admin
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();
      roleValue = adminProfile?.role;
    }

    const role = isUserRole(roleValue) ? roleValue : "patient";
    return { userId: user.id, role };
  } catch {
    return { userId: null, role: null };
  }
}

/** Server layout guard — patients cannot open staff/admin/doctor portals. */
export async function requirePortalAccess(pathname: string) {
  // Portal auth is per-request; avoid prerender / Date.now blocking errors
  await connection();

  const { userId, role } = await getSessionRole();
  if (!userId || !role) {
    redirect(`/login?next=${encodeURIComponent(pathname)}`);
  }
  if (!canAccessPortal(role, pathname)) {
    redirect(roleHome[role]);
  }
  return { userId, role };
}

export async function requireApiRoles(allowed: UserRole[]) {
  const { userId, role } = await getSessionRole();
  if (!userId || !role || !allowed.includes(role)) {
    return { ok: false as const, status: 401 as const, role: null };
  }
  return { ok: true as const, userId, role };
}
