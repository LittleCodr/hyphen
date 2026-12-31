"use client";

import Image from "next/image";
import { useRef, useState } from "react";

/**
 * Hover image swap + hover zoom + colour-swatch sweep, in one media frame.
 *
 * - Hovering crossfades to the second shot so shoppers see the alternate angle
 *   without clicking through.
 * - Holding the pointer still magnifies around the cursor, so fabric and
 *   texture are readable in place.
 * - Changing swatch wipes the new colour across the frame rather than cutting.
 */
export function HoverSwapImage({
  primary,
  secondary,
  alt,
  sizes = "(min-width: 1024px) 25vw, 50vw",
  zoom = true,
  sweepKey,
  className = "",
  priority = false,
}: {
  primary: string;
  secondary?: string;
  alt: string;
  sizes?: string;
  zoom?: boolean;
  /** Change this when the selected colour changes to trigger the sweep. */
  sweepKey?: string;
  className?: string;
  priority?: boolean;
}) {
  const [hover, setHover] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const holdRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const onMove = (e: React.MouseEvent) => {
    const frame = frameRef.current;
    if (!frame) return;
    const r = frame.getBoundingClientRect();
    frame.style.setProperty("--ox", `${((e.clientX - r.left) / r.width) * 100}%`);
    frame.style.setProperty("--oy", `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  const enter = () => {
    setHover(true);
    if (!zoom) return;
    holdRef.current = setTimeout(() => setZoomed(true), 260);
  };

  const leave = () => {
    setHover(false);
    setZoomed(false);
    if (holdRef.current) clearTimeout(holdRef.current);
  };

  return (
    <div
      ref={frameRef}
      onMouseEnter={enter}
      onMouseLeave={leave}
      onMouseMove={onMove}
      className={`relative overflow-hidden bg-[var(--color-bg-well)] ${className}`}
      style={{ transformOrigin: "var(--ox, 50%) var(--oy, 50%)" }}
    >
      <Image
        src={primary}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className="blend-product object-cover"
        style={{
          transform: `scale(${zoomed ? 1.9 : hover && secondary ? 1.03 : 1})`,
          transformOrigin: "var(--ox, 50%) var(--oy, 50%)",
          opacity: hover && secondary ? 0 : 1,
          transition:
            "transform var(--dur-slow) var(--ease-out-expo), opacity var(--dur-base) var(--ease-out-soft)",
        }}
      />

      {secondary ? (
        <Image
          src={secondary}
          alt=""
          aria-hidden="true"
          fill
          sizes={sizes}
          className="blend-product object-cover"
          style={{
            transform: `scale(${zoomed ? 1.9 : hover ? 1.03 : 1.06})`,
            transformOrigin: "var(--ox, 50%) var(--oy, 50%)",
            opacity: hover ? 1 : 0,
            transition:
              "transform var(--dur-slow) var(--ease-out-expo), opacity var(--dur-base) var(--ease-out-soft)",
          }}
        />
      ) : null}

      {/* Colour sweep: remounts on swatch change and wipes across once. */}
      {sweepKey ? (
        <span
          key={sweepKey}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 origin-left"
          style={{
            background: "var(--sweep-color, var(--brand-main))",
            animation: "swatch-sweep 620ms var(--ease-out-expo) both",
          }}
        />
      ) : null}

      {zoom ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 right-2 rounded-full bg-[oklch(17.8%_0_0_/_0.62)] px-2 py-1 text-[10px] font-medium uppercase tracking-wider text-white"
          style={{
            opacity: hover && !zoomed ? 1 : 0,
            transition: "opacity var(--dur-base) var(--ease-out-soft)",
          }}
        >
          Hold to zoom
        </span>
      ) : null}
    </div>
  );
}
