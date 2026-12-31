"use client";

import { type ReactNode } from "react";

/**
 * CSS scroll-driven primitives. Each is backed by `animation-timeline: view()`
 * in globals.css, so they cost no JS and no scroll listener. Where the browser
 * lacks support (or reduced motion is on) the element renders in its finished
 * state — never blank.
 */

/** Hero media that settles from a slight overscale as it enters. */
export function HeroZoom({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`overflow-hidden ${className}`}>
      <div className="hero-zoom-media h-full w-full">{children}</div>
    </div>
  );
}

/** Content revealed through an expanding circular mask. */
export function CircleReveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`circle-reveal ${className}`}>{children}</div>;
}

/** A rule that draws itself left-to-right as it scrolls into view. */
export function RisingLine({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`rising-line block h-px w-full bg-[var(--color-border-strong)] ${className}`}
    />
  );
}

/** A set of rules that draw in sequence — used as a section divider. */
export function RisingLines({
  count = 3,
  className = "",
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div aria-hidden="true" className={`flex flex-col gap-2 ${className}`}>
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className="rising-line block h-px bg-[var(--color-border-strong)]"
          style={{
            width: `${100 - i * 18}%`,
            animationDelay: `${i * 90}ms`,
          }}
        />
      ))}
    </div>
  );
}

/** Fade-and-rise on entry. */
export function RevealUp({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`reveal-up ${className}`}>{children}</div>;
}

/** Film grain — sits over a positioned parent. */
export function FilmGrain({ opacity = 0.16 }: { opacity?: number }) {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      <div className="grain-overlay" style={{ opacity }} />
    </div>
  );
}
