"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { clinic } from "@/lib/clinic";
import { cn } from "@/lib/utils";
import { whatsappUrl } from "@/lib/whatsapp";

const HIDDEN = ["/book", "/login", "/patient", "/staff", "/admin", "/doctor"];
const HOME_SHOW_AFTER_PX = 96;

export function MobileHudDock() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [revealed, setRevealed] = useState(!isHome);

  useEffect(() => {
    if (!isHome) {
      setRevealed(true);
      return;
    }

    const update = () => {
      setRevealed(window.scrollY > HOME_SHOW_AFTER_PX);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [isHome]);

  if (HIDDEN.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return null;
  }

  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-x-0 bottom-0 z-40 md:hidden",
        "transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
        revealed
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-5 opacity-0",
      )}
      aria-hidden={!revealed}
    >
      <div
        className={cn(
          "mx-3.5 mb-[max(0.7rem,var(--safe-bottom))]",
          revealed ? "pointer-events-auto" : "pointer-events-none",
        )}
      >
        <div className="mobile-hud-dock mobile-dock-bar relative flex items-center gap-2 rounded-[1.55rem] border border-white/12 bg-[linear-gradient(160deg,rgba(28,14,48,0.96),rgba(12,6,24,0.94))] p-1.5 backdrop-blur-2xl">
          <a
            href={whatsappUrl()}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={revealed ? 0 : -1}
            className="tap-smooth inline-flex min-h-[3.15rem] min-w-[3.15rem] items-center justify-center rounded-[1.2rem] bg-[#25D366] text-white shadow-[0_8px_20px_rgba(37,211,102,0.35)]"
            aria-label="WhatsApp the clinic"
          >
            <WhatsAppIcon className="h-[1.15rem] w-[1.15rem]" />
          </a>
          <Link
            href="/book"
            tabIndex={revealed ? 0 : -1}
            className="tap-smooth inline-flex min-h-[3.15rem] flex-1 items-center justify-center rounded-[1.2rem] bg-gradient-to-r from-white via-[#faf7ff] to-[#efe6ff] px-4 text-[0.92rem] font-semibold tracking-[-0.01em] text-plum shadow-[0_10px_28px_rgba(0,0,0,0.22)]"
          >
            {clinic.bookCta}
          </Link>
        </div>
      </div>
    </div>
  );
}
