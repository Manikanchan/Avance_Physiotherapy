import type { UserRole } from "@/types/database";

export const roleHome: Record<UserRole, string> = {
  admin: "/admin",
  staff: "/staff",
  doctor: "/doctor",
  patient: "/patient",
};

/**
 * Which roles may open each portal prefix.
 * Patients are only allowed on /patient — never admin/staff/doctor.
 */
export const portalRoles: Record<string, UserRole[]> = {
  "/admin": ["admin"],
  "/staff": ["admin", "staff"],
  "/doctor": ["admin", "doctor"],
  "/patient": ["patient"],
};

export function isUserRole(value: string | null | undefined): value is UserRole {
  return (
    value === "admin" ||
    value === "staff" ||
    value === "doctor" ||
    value === "patient"
  );
}

export function portalPrefix(pathname: string): string | null {
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return "/admin";
  if (pathname === "/staff" || pathname.startsWith("/staff/")) return "/staff";
  if (pathname === "/doctor" || pathname.startsWith("/doctor/")) return "/doctor";
  if (pathname === "/patient" || pathname.startsWith("/patient/"))
    return "/patient";
  return null;
}

export function canAccessPortal(role: UserRole, pathname: string): boolean {
  const prefix = portalPrefix(pathname);
  if (!prefix) return true;
  return portalRoles[prefix]?.includes(role) ?? false;
}
