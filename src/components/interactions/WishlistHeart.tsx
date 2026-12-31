"use client";

import { Heart } from "lucide-react";
import { useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";

/**
 * Wishlist heart — pops on save and emits a short burst of particles, so the
 * save registers as an event rather than a silent state flip.
 */
export function WishlistHeart({
  saved,
  onToggle,
  label,
  className = "",
}: {
  saved: boolean;
  onToggle: () => void;
  label: string;
  className?: string;
}) {
  const [bursting, setBursting] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);

  const handle = () => {
    const wasSaved = saved;
    onToggle();
    if (wasSaved || prefersReducedMotion()) return;
    setBursting(true);
    window.setTimeout(() => setBursting(false), 620);
  };

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={handle}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${label} from wishlist` : `Save ${label} to wishlist`}
      className={`relative grid h-9 w-9 place-items-center rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-bg-card)]/90 backdrop-blur-sm transition-colors hover:border-[var(--color-border-strong)] ${className}`}
    >
      <Heart
        className={`h-4 w-4 transition-colors ${bursting ? "heart-pop" : ""}`}
        style={{
          fill: saved ? "var(--color-accent-pink)" : "transparent",
          color: saved ? "var(--color-accent-pink)" : "var(--color-ink-secondary)",
        }}
      />

      {bursting ? (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0">
          {Array.from({ length: 6 }).map((_, i) => (
            <span
              key={i}
              className="absolute left-1/2 top-1/2 h-1 w-1 rounded-full bg-[var(--color-accent-pink)]"
              style={{
                animation: `heart-spark 560ms var(--ease-out-expo) both`,
                transform: `rotate(${i * 60}deg)`,
                ["--spark-angle" as string]: `${i * 60}deg`,
              }}
            />
          ))}
        </span>
      ) : null}
    </button>
  );
}
