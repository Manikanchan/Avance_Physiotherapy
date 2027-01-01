"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { clinic } from "@/lib/clinic";
import { cn } from "@/lib/utils";
import { whatsappUrl } from "@/lib/whatsapp";

const links = [
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/doctors", label: "Doctors" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const onDark = pathname === "/";
  const barDark = onDark || open;

  const closeMenu = () => setOpen(false);

  useEffect(() => {
    closeMenu();
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    window.addEventListener("keydown", onKey);
    menuBtnRef.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-[70] border-b transition-[background-color,backdrop-filter,border-color,color] duration-300",
          "pt-[max(0px,var(--safe-top))]",
          barDark
            ? scrolled || open
              ? "border-white/15 bg-plum/95 text-white shadow-[0_8px_28px_rgba(0,0,0,0.28)] backdrop-blur-2xl"
              : "border-white/10 bg-plum/70 text-white shadow-[0_6px_24px_rgba(0,0,0,0.22)] backdrop-blur-xl"
            : scrolled
              ? "border-lilac/25 bg-white/90 text-ink backdrop-blur-2xl"
              : "border-transparent bg-transparent text-ink",
        )}
      >
        <div className="container-narrow flex h-14 items-center justify-between gap-3 px-4 sm:h-16 sm:px-8 lg:px-12">
          <Logo
            light={barDark}
            size="sm"
            onClick={closeMenu}
            className={
              barDark ? "drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)]" : undefined
            }
          />

          <nav className="nav-scroll hidden items-center gap-1 overflow-x-auto md:flex">
            {links.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                    barDark
                      ? active
                        ? "bg-white/10 text-white shadow-[inset_0_0_0_1px_rgba(94,234,212,0.35)]"
                        : "text-lilac/80 hover:bg-white/5 hover:text-white"
                      : active
                        ? "bg-lilac-soft text-rebecca shadow-[inset_0_0_0_1px_rgba(94,234,212,0.35)]"
                        : "text-muted hover:bg-lilac-soft/60 hover:text-ink",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <Button
              href="/login"
              variant={barDark ? "ghost" : "secondary"}
              className={
                barDark
                  ? "text-white hover:bg-white/10 hover:text-white"
                  : undefined
              }
            >
              Login
            </Button>
            <Button href="/book" variant={barDark ? "light" : "primary"}>
              {clinic.bookCta}
            </Button>
          </div>

          <button
            ref={menuBtnRef}
            type="button"
            className={cn(
              "tap-smooth inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border md:hidden",
              open && "mobile-menu-live border-signal/50 bg-signal/15 text-signal",
              !open && barDark
                ? "border-white/25 bg-white/15 text-white shadow-[0_2px_12px_rgba(0,0,0,0.25)] hover:bg-white/20"
                : null,
              !open && !barDark
                ? "border-lilac/40 bg-white/70 text-ink shadow-sm hover:bg-lilac-soft"
                : null,
            )}
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {open ? (
        <div
          id={menuId}
          className="fixed inset-0 z-[60] md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <button
            type="button"
            className="mobile-menu-backdrop absolute inset-0"
            aria-label="Close menu"
            onClick={closeMenu}
          />

          {/* Futuristic top dropdown */}
          <div
            className="mobile-menu-sheet absolute inset-x-0 top-[calc(3.5rem+var(--safe-top))] px-3 pt-2"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mobile-menu-panel relative max-h-[min(78svh,36rem)] overflow-hidden rounded-[1.6rem]">
              <div className="mobile-menu-scan" aria-hidden />

              {/* HUD corners */}
              <span
                className="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l-2 border-t-2 border-signal/70"
                aria-hidden
              />
              <span
                className="pointer-events-none absolute right-3 top-3 h-4 w-4 border-r-2 border-t-2 border-signal/70"
                aria-hidden
              />
              <span
                className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b-2 border-l-2 border-signal/50"
                aria-hidden
              />
              <span
                className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b-2 border-r-2 border-signal/50"
                aria-hidden
              />

              <div className="relative border-b border-white/10 px-5 pb-3 pt-4">
                <p className="inline-flex items-center gap-2 font-mono text-[0.62rem] uppercase tracking-[0.24em] text-signal">
                  <span className="signal-dot" aria-hidden />
                  System nav
                </p>
                <p className="mt-1 text-xs text-lilac/70">
                  Avance · {clinic.serviceModeLabel}
                </p>
              </div>

              <nav className="relative max-h-[42svh] overflow-y-auto overscroll-contain px-3 py-3">
                <ul className="flex flex-col gap-1.5">
                  {links.map((link) => {
                    const active = pathname === link.href;
                    return (
                      <li key={link.href} className="mobile-menu-link">
                        <Link
                          href={link.href}
                          onClick={closeMenu}
                          className={cn(
                            "tap-smooth group flex items-center justify-between rounded-2xl px-4 py-3.5 transition",
                            active
                              ? "bg-gradient-to-r from-signal/15 to-white/5 shadow-[inset_0_0_0_1px_rgba(94,234,212,0.35)]"
                              : "bg-white/[0.03] hover:bg-white/[0.07] active:bg-white/10",
                          )}
                        >
                          <span
                            className={cn(
                              "text-[1.12rem] font-medium tracking-[-0.02em]",
                              active ? "text-white" : "text-lilac/95",
                            )}
                          >
                            {link.label}
                          </span>
                          <ArrowUpRight
                            className={cn(
                              "h-4 w-4 transition group-active:translate-x-0.5 group-active:-translate-y-0.5",
                              active ? "text-signal" : "text-white/35",
                            )}
                            aria-hidden
                          />
                        </Link>
                      </li>
                    );
                  })}
                  <li className="mobile-menu-link">
                    <Link
                      href="/login"
                      onClick={closeMenu}
                      className="tap-smooth group flex items-center justify-between rounded-2xl bg-white/[0.03] px-4 py-3.5 transition hover:bg-white/[0.07] active:bg-white/10"
                    >
                      <span className="text-[1.12rem] font-medium tracking-[-0.02em] text-lilac/95">
                        Login
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 text-white/35"
                        aria-hidden
                      />
                    </Link>
                  </li>
                </ul>
              </nav>

              <div className="relative space-y-2.5 border-t border-white/10 bg-black/25 px-3 pb-[max(1rem,var(--safe-bottom))] pt-3">
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={whatsappUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={closeMenu}
                    className="tap-smooth inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-[#25D366]/35 bg-[#25D366]/15 text-sm font-semibold text-[#25D366]"
                  >
                    <WhatsAppIcon className="h-4 w-4" />
                    WhatsApp
                  </a>
                  <Button
                    href="/book"
                    variant="light"
                    className="tap-smooth min-h-12 w-full rounded-2xl"
                  >
                    {clinic.bookCta}
                  </Button>
                </div>
                <p className="px-1 pb-1 text-center font-mono text-[0.58rem] uppercase tracking-[0.2em] text-lilac/45">
                  Channel open · {clinic.phoneDisplay}
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
