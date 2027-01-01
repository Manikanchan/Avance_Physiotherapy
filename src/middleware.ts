import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  canAccessPortal,
  isUserRole,
  portalPrefix,
  roleHome,
} from "@/lib/auth";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const portal = portalPrefix(pathname);

  // Public site + APIs skip auth entirely (biggest TTFB win)
  if (!portal) {
    return NextResponse.next();
  }

  let response = NextResponse.next({
    request,
  });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    return response;
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const login = request.nextUrl.clone();
    login.pathname = "/login";
    login.searchParams.set("next", pathname);
    return NextResponse.redirect(login);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  // Default deny to patient privileges if role missing/unknown
  const role = isUserRole(profile?.role) ? profile.role : "patient";

  if (!canAccessPortal(role, pathname)) {
    const home = request.nextUrl.clone();
    home.pathname = roleHome[role];
    home.search = "";
    return NextResponse.redirect(home);
  }

  // Extra explicit deny: patients never reach staff/admin/doctor
  if (
    role === "patient" &&
    (portal === "/staff" || portal === "/admin" || portal === "/doctor")
  ) {
    const home = request.nextUrl.clone();
    home.pathname = "/patient";
    home.search = "";
    return NextResponse.redirect(home);
  }

  return response;
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/staff/:path*",
    "/doctor/:path*",
    "/patient/:path*",
  ],
};
