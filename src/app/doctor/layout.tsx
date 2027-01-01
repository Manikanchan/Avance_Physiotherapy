import { PortalShell } from "@/components/layout/PortalShell";
import { requirePortalAccess } from "@/lib/auth-server";

export const instant = false;

const nav = [
  { href: "/doctor", label: "Schedule" },
  { href: "/doctor/forms", label: "Forms" },
  { href: "/doctor/plans", label: "Plans" },
  { href: "/doctor/exercises", label: "Exercises" },
  { href: "/doctor/photos", label: "Photos" },
  { href: "/doctor/notes", label: "Reviews" },
];

export default async function DoctorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requirePortalAccess("/doctor");

  return (
    <PortalShell title="Doctor" roleLabel="Doctor portal" nav={nav}>
      {children}
    </PortalShell>
  );
}
