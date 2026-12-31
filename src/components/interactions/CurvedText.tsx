"use client";

import { useId } from "react";

/**
 * Curved text — set on a circular path via SVG textPath so the glyphs follow
 * the arc properly instead of each character being rotated individually.
 */
export function CurvedText({
  text,
  size = 180,
  className = "",
  spin = true,
  reverse = false,
}: {
  text: string;
  size?: number;
  className?: string;
  spin?: boolean;
  reverse?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  const r = size / 2 - 16;
  const sweep = reverse ? 0 : 1;
  const d = `M ${size / 2},${size / 2 - r} a ${r},${r} 0 1,${sweep} 0,${2 * r} a ${r},${r} 0 1,${sweep} 0,${-2 * r}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={`${spin ? "curved-text" : ""} ${className}`}
      role="img"
      aria-label={text}
    >
      <defs>
        <path id={`curve-${id}`} d={d} fill="none" />
      </defs>
      <text
        fontSize={size * 0.082}
        letterSpacing={size * 0.022}
        className="fill-current font-display uppercase"
      >
        <textPath href={`#curve-${id}`} startOffset="0%">
          {text}
        </textPath>
      </text>
    </svg>
  );
}
