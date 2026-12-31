"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "./useReducedMotion";

/**
 * Link preview — an inline link that raises a thumbnail that tracks the cursor.
 * Keyboard users get the same card, anchored to the link, since there is no
 * pointer position to follow.
 */
export function LinkPreview({
  href,
  children,
  image,
  label,
  className = "",
}: {
  href: string;
  children: ReactNode;
  image: string;
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [anchored, setAnchored] = useState(false);
  const cardRef = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  const track = (e: React.MouseEvent) => {
    const card = cardRef.current;
    if (!card || reduced) return;
    const host = (e.currentTarget as HTMLElement).getBoundingClientRect();
    card.style.setProperty("--px", `${e.clientX - host.left}px`);
  };

  return (
    <span
      className={`relative inline-block ${className}`}
      onMouseEnter={() => {
        setAnchored(false);
        setOpen(true);
      }}
      onMouseLeave={() => setOpen(false)}
      onMouseMove={track}
    >
      <Link
        href={href}
        className="underline decoration-[var(--brand-accent)] decoration-2 underline-offset-4 transition-colors hover:text-[var(--brand-accent)]"
        onFocus={() => {
          setAnchored(true);
          setOpen(true);
        }}
        onBlur={() => setOpen(false)}
      >
        {children}
      </Link>

      <span
        ref={cardRef}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-full z-[var(--z-megamenu)] mb-3 hidden w-44 overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border-medium)] bg-[var(--color-bg-card)] shadow-[var(--shadow-overlay)] md:block"
        style={{
          left: anchored ? "0" : "var(--px, 50%)",
          transform: `translateX(${anchored ? "0" : "-50%"}) translateY(${open ? "0" : "8px"}) scale(${open ? 1 : 0.94})`,
          opacity: open ? 1 : 0,
          filter: open ? "blur(0)" : "blur(6px)",
          transition:
            "opacity var(--dur-base) var(--ease-out-soft), transform var(--dur-base) var(--ease-out-expo), filter var(--dur-base) var(--ease-out-soft)",
        }}
      >
        <span className="block aspect-[4/3] overflow-hidden bg-[var(--color-bg-well)]">
          <Image
            src={image}
            alt=""
            width={240}
            height={180}
            className="h-full w-full object-cover"
          />
        </span>
        {label ? (
          <span className="block px-3 py-2 text-[11px] font-medium leading-tight text-[var(--color-ink-secondary)]">
            {label}
          </span>
        ) : null}
      </span>
    </span>
  );
}
