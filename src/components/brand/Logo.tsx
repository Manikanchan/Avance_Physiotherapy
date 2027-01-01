"use client";

import Link from "next/link";
import { useId } from "react";
import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  showWordmark?: boolean;
  size?: "sm" | "md" | "lg";
  light?: boolean;
  href?: string | false;
  onClick?: () => void;
};

const sizes = {
  sm: { mark: "h-9 w-9", word: "text-base", sub: "text-[0.62rem]" },
  md: { mark: "h-11 w-11", word: "text-lg", sub: "text-[0.65rem]" },
  lg: { mark: "h-16 w-16", word: "text-2xl", sub: "text-[0.7rem]" },
};

/**
 * Advanced AP mark — person mid-exercise (forms the A energy)
 * beside a crafted P (posture + range-of-motion). Previous concept, higher craft.
 */
export function LogoMark({
  className,
  light = false,
}: {
  className?: string;
  light?: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const ink = light ? "#663399" : "#ffffff";
  const accent = light ? "#663399" : "#efe6f8";
  const mute = light ? "#8b6bb0" : "#c4a8e0";
  const gradId = `ap-bg-${uid}`;
  const glowId = `ap-glow-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      aria-hidden
      fill="none"
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="6"
          y1="2"
          x2="58"
          y2="62"
          gradientUnits="userSpaceOnUse"
        >
          {light ? (
            <>
              <stop stopColor="#ffffff" />
              <stop offset="1" stopColor="#f2ecf8" />
            </>
          ) : (
            <>
              <stop stopColor="#8250b8" />
              <stop offset="0.55" stopColor="#663399" />
              <stop offset="1" stopColor="#4a1f70" />
            </>
          )}
        </linearGradient>
        <radialGradient id={glowId} cx="30%" cy="28%" r="55%">
          <stop
            stopColor={light ? "#663399" : "#ffffff"}
            stopOpacity={light ? 0.06 : 0.14}
          />
          <stop offset="1" stopColor={light ? "#663399" : "#ffffff"} stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="64" height="64" rx="17" fill={`url(#${gradId})`} />
      <rect width="64" height="64" rx="17" fill={`url(#${glowId})`} />
      {light ? (
        <rect
          x="0.8"
          y="0.8"
          width="62.4"
          height="62.4"
          rx="16.2"
          stroke="#663399"
          strokeOpacity="0.14"
        />
      ) : (
        <rect
          x="3.5"
          y="3.5"
          width="57"
          height="57"
          rx="14"
          stroke="#e8dff3"
          strokeOpacity="0.18"
        />
      )}

      {/* Layered motion arcs — advanced energy / ROM */}
      <path
        d="M7 42 C13 26 21 15 32 11"
        stroke={mute}
        strokeOpacity={light ? 0.22 : 0.35}
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M9 46 C16 28 25 17 36 13"
        stroke={mute}
        strokeOpacity={light ? 0.14 : 0.22}
        strokeWidth="1.1"
        strokeLinecap="round"
      />

      {/* ===== Exercising figure ===== */}
      {/* Head with subtle highlight ring */}
      <circle cx="22" cy="12.5" r="4.1" fill={ink} />
      <circle
        cx="20.6"
        cy="11.2"
        r="1.1"
        fill={accent}
        fillOpacity={light ? 0.25 : 0.35}
      />

      {/* Torso — slight lean into the stretch */}
      <path
        d="M22 16.8 C21.2 21.5 20.2 26.5 19.2 32.2"
        stroke={ink}
        strokeWidth="3.35"
        strokeLinecap="round"
      />

      {/* Overhead reach — primary exercise line */}
      <path
        d="M21.2 19.2 C16.8 15.2 12.2 11.2 8.2 7.2"
        stroke={accent}
        strokeWidth="3.15"
        strokeLinecap="round"
      />
      {/* Hand */}
      <circle cx="8.2" cy="7.2" r="1.85" fill={accent} />
      {/* Wrist joint */}
      <circle cx="11.4" cy="10.6" r="1.05" fill={ink} fillOpacity={light ? 0.45 : 0.55} />

      {/* Balance arm */}
      <path
        d="M20.8 22 L30.2 27.6"
        stroke={accent}
        strokeWidth="3.15"
        strokeLinecap="round"
      />
      <circle cx="30.2" cy="27.6" r="1.85" fill={accent} />
      <circle cx="24.8" cy="24.4" r="1.05" fill={ink} fillOpacity={light ? 0.45 : 0.55} />

      {/* Shoulder hub */}
      <circle cx="21" cy="20.2" r="1.35" fill={ink} />

      {/* Active stance / lunge legs */}
      <path
        d="M19.2 32.2 L13.2 50.2"
        stroke={ink}
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <path
        d="M19.2 32.2 L28.4 50.2"
        stroke={ink}
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      {/* Hip + knees */}
      <circle cx="19.2" cy="32.2" r="1.45" fill={accent} />
      <circle cx="15.6" cy="42.4" r="1.05" fill={mute} fillOpacity={light ? 0.5 : 0.75} />
      <circle cx="24.4" cy="42.4" r="1.05" fill={mute} fillOpacity={light ? 0.5 : 0.75} />

      {/* Ground contact — dual feet */}
      <path
        d="M10.5 51.6 H16.2"
        stroke={mute}
        strokeOpacity={light ? 0.4 : 0.55}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M25.5 51.6 H31.2"
        stroke={mute}
        strokeOpacity={light ? 0.4 : 0.55}
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* ===== Crafted letter P ===== */}
      <path
        d="M38.5 50.5 V11.5"
        stroke={ink}
        strokeWidth="3.7"
        strokeLinecap="round"
      />
      <path
        d="M38.5 11.5 C51.2 11.5 56.8 19.8 56.8 28.8 C56.8 37.8 50.6 45 38.5 45"
        stroke={ink}
        strokeWidth="3.7"
        strokeLinecap="round"
      />
      {/* Inner ROM track inside P */}
      <path
        d="M41.5 16.5 C50 17.5 52.2 23.5 52 29 C51.7 35 47.2 40.2 38.5 41.2"
        stroke={mute}
        strokeOpacity={light ? 0.35 : 0.5}
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <circle cx="38.5" cy="11.5" r="2.15" fill={accent} />
      <circle
        cx="56.8"
        cy="28.8"
        r="2.15"
        fill={mute}
        fillOpacity={light ? 0.55 : 0.95}
      />
    </svg>
  );
}

export function Logo({
  className,
  showWordmark = true,
  size = "md",
  light = false,
  href = "/",
  onClick,
}: LogoProps) {
  const s = sizes[size];

  const content = (
    <>
      <LogoMark
        light={light}
        className={cn(
          "shrink-0 shadow-[0_8px_22px_rgba(42,21,64,0.22)]",
          s.mark,
        )}
      />
      {showWordmark ? (
        <span className="logo-lockup leading-none">
          <span
            className={cn(
              "logo-wordmark block font-display font-semibold tracking-[-0.03em]",
              s.word,
              light ? "logo-wordmark--light" : "logo-wordmark--ink",
            )}
          >
            Avance
          </span>
          <span
            className={cn(
              "logo-submark mt-1 block font-medium uppercase tracking-[0.22em]",
              s.sub,
              light ? "text-lilac/90" : "text-muted",
            )}
          >
            Physiotherapy
          </span>
        </span>
      ) : null}
    </>
  );

  const classes = cn(
    "inline-flex items-center gap-3 rounded-xl outline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-signal",
    className,
  );

  if (href === false) {
    return (
      <span className={classes} onClick={onClick}>
        {content}
      </span>
    );
  }

  return (
    <Link
      href={href}
      className={classes}
      aria-label="Avance Physiotherapy home"
      onClick={onClick}
    >
      {content}
    </Link>
  );
}
