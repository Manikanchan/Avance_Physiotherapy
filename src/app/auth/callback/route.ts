import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { siteUrl } from "@/lib/utils";

/**
 * Supabase email-link callback (password reset / confirm).
 * Exchanges ?code= for a session, then redirects to `next`.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const nextRaw = searchParams.get("next") || "/login/update-password";
  const next =
    nextRaw.startsWith("/") && !nextRaw.startsWith("//")
      ? nextRaw
      : "/login/update-password";

  const base = siteUrl();

  if (code) {
    try {
      const supabase = await createClient();
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        return NextResponse.redirect(new URL(next, base));
      }
    } catch {
      /* fall through */
    }
  }

  const fail = new URL("/login", base);
  fail.searchParams.set("error", "reset_link_invalid");
  return NextResponse.redirect(fail);
}
