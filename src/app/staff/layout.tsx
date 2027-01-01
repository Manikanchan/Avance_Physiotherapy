import { PortalShell } from "@/components/layout/PortalShell";
import { requirePortalAccess } from "@/lib/auth-server";

/** Auth + cookies — allow blocking render for this portal */
export const instant = false;

const nav = [
  { href: "/staff", label: "Appointments" },
  { href: "/staff/history", label: "Patient history" },
  { href: "/staff/forms", label: "Forms" },
  { href: "/staff/exercises", label: "Exercises" },
  { href: "/staff/waitlist", label: "Waitlist" },
  { href: "/staff/reminders", label: "Reminders" },
];

export default async function StaffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requirePortalAccess("/staff");

  return (
    <PortalShell title="Front desk" roleLabel="Staff portal" nav={nav}>
      {children}
    </PortalShell>
  );
}
