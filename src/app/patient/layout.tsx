import { PortalShell } from "@/components/layout/PortalShell";
import { requirePortalAccess } from "@/lib/auth-server";

export const instant = false;

const nav = [
  { href: "/patient", label: "Overview" },
  { href: "/patient/forms", label: "Forms" },
  { href: "/patient/plan", label: "Plan" },
  { href: "/patient/exercises", label: "Exercises" },
  { href: "/patient/photos", label: "Photos" },
  { href: "/patient/packages", label: "Packages" },
  { href: "/patient/waitlist", label: "Waitlist" },
  { href: "/patient/history", label: "History" },
  { href: "/book", label: "Book" },
];

export default async function PatientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requirePortalAccess("/patient");

  return (
    <PortalShell title="My care" roleLabel="Patient portal" nav={nav}>
      {children}
    </PortalShell>
  );
}
