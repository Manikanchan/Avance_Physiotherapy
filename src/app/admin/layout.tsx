import { PortalShell } from "@/components/layout/PortalShell";
import { requirePortalAccess } from "@/lib/auth-server";

export const instant = false;

const nav = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/history", label: "Patient history" },
  { href: "/admin/doctors", label: "Doctors" },
  { href: "/admin/services", label: "Services" },
  { href: "/admin/packages", label: "Packages" },
  { href: "/admin/analytics", label: "Analytics" },
  { href: "/staff", label: "Confirm bookings" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requirePortalAccess("/admin");

  return (
    <PortalShell title="Clinic admin" roleLabel="Admin" nav={nav}>
      {children}
    </PortalShell>
  );
}
