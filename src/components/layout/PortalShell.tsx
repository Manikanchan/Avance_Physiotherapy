"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string };

type Props = {
  title: string;
  roleLabel: string;
  nav: NavItem[];
  children: React.ReactNode;
};

export function PortalShell({ title, roleLabel, nav, children }: Props) {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-mist pb-[max(1rem,var(--safe-bottom))]">
      <div className="sticky top-0 z-40 border-b border-lilac/30 bg-surface/95 backdrop-blur-md">
        <div className="container-narrow flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-8 sm:py-4">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <Logo
              size="sm"
              showWordmark
              className="shrink-0 max-[380px]:[&>span:last-child]:hidden"
            />
            <div className="hidden h-8 w-px bg-lilac/40 sm:block" />
            <div className="min-w-0">
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-rebecca sm:text-xs">
                {roleLabel}
              </p>
              <h1 className="truncate font-display text-lg text-ink sm:text-xl">
                {title}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/login"
              className="rounded-full px-3 py-2 text-sm font-medium text-muted hover:bg-lilac-soft hover:text-rebecca"
            >
              Switch
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="rounded-full px-3 py-2 text-sm font-medium text-muted hover:bg-lilac-soft hover:text-rebecca"
            >
              Sign out
            </button>
          </div>
        </div>
        <nav className="nav-scroll container-narrow flex gap-1 overflow-x-auto px-4 pb-3 sm:px-8">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-medium transition sm:px-4",
                pathname === item.href
                  ? "bg-rebecca text-white"
                  : "text-muted hover:bg-lilac-soft hover:text-ink",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="container-narrow px-4 py-6 sm:px-8 sm:py-8">{children}</div>
    </div>
  );
}
