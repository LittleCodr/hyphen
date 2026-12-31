"use client";

import { useId, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";

/**
 * Liquid heart — the fill behaves like liquid in glass: it sloshes past the
 * level, rocks back, then settles. Two offset sine waves give the surface its
 * wobble; the heart itself is the clip.
 */
export function LiquidHeart({
  filled,
  onToggle,
  label,
  size = 36,
}: {
  filled: boolean;
  onToggle: () => void;
  label: string;
  size?: number;
}) {
  const id = useId().replace(/:/g, "");
  const [sloshing, setSloshing] = useState(false);

  const handle = () => {
    onToggle();
    if (prefersReducedMotion()) return;
    setSloshing(true);
    window.setTimeout(() => setSloshing(false), 900);
  };

  const heartPath =
    "M12 21s-7.2-4.6-9.3-9.2C1.1 8.2 2.8 4.5 6.3 3.6c2-.5 4 .3 5.2 1.9 1.2-1.6 3.2-2.4 5.2-1.9 3.5.9 5.2 4.6 3.6 8.2C19.2 16.4 12 21 12 21z";

  return (
    <button
      type="button"
      onClick={handle}
      aria-pressed={filled}
      aria-label={filled ? `Remove ${label} from wishlist` : `Save ${label} to wishlist`}
      className="grid place-items-center rounded-full p-1.5 transition-transform active:scale-95"
      style={{ width: size + 12, height: size + 12 }}
    >
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <defs>
          <clipPath id={`heart-${id}`}>
            <path d={heartPath} />
          </clipPath>
        </defs>

        {/* Glass */}
        <path
          d={heartPath}
          fill="none"
          stroke={filled ? "var(--color-accent-pink)" : "var(--color-ink-secondary)"}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />

        {/* Liquid */}
        <g clipPath={`url(#heart-${id})`}>
          <g
            style={{
              transform: `translateY(${filled ? 0 : 24}px)`,
              transition: sloshing
                ? "transform 820ms var(--ease-spring)"
                : "transform var(--dur-slow) var(--ease-out-soft)",
            }}
          >
            <path
              d="M-12 6 Q -6 2.4 0 6 T 12 6 T 24 6 T 36 6 V 30 H -12 Z"
              fill="var(--color-accent-pink)"
              opacity="0.92"
              style={{
                animation: sloshing ? "liquid-wave-a 900ms var(--ease-in-out)" : undefined,
              }}
            />
            <path
              d="M-12 7.4 Q -6 10.6 0 7.4 T 12 7.4 T 24 7.4 T 36 7.4 V 30 H -12 Z"
              fill="var(--color-accent-pink)"
              opacity="0.55"
              style={{
                animation: sloshing ? "liquid-wave-b 900ms var(--ease-in-out)" : undefined,
              }}
            />
          </g>
        </g>
      </svg>
    </button>
  );
}
