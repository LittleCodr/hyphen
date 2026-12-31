"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useReducedMotion } from "./useReducedMotion";

export interface ParallaxLayer {
  /** 0 = pinned to the page, 1 = moves a full viewport. Back layers get more. */
  depth: number;
  content: ReactNode;
  className?: string;
}

/**
 * Parallax layers — depth is driven by one rAF-throttled scroll read, and every
 * layer is written in the same frame so they can never shear apart.
 */
export function ParallaxLayers({
  layers,
  className = "",
  height = "100dvh",
}: {
  layers: ParallaxLayer[];
  className?: string;
  height?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const host = hostRef.current;
    if (!host) return;

    let frame = 0;
    let active = true;

    const write = () => {
      frame = 0;
      const rect = host.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // -1 above the fold .. 0 centred .. 1 below
      const progress = (rect.top + rect.height / 2 - vh / 2) / vh;

      layerRefs.current.forEach((el, i) => {
        const depth = layers[i]?.depth ?? 0;
        if (!el) return;
        el.style.transform = `translate3d(0, ${(-progress * depth * 100).toFixed(2)}px, 0)`;
      });
    };

    const onScroll = () => {
      if (frame || !active) return;
      frame = requestAnimationFrame(write);
    };

    write();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      active = false;
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [layers, reduced]);

  return (
    <div
      ref={hostRef}
      className={`relative isolate overflow-hidden ${className}`}
      style={{ height }}
    >
      {layers.map((layer, i) => (
        <div
          key={i}
          ref={(el) => {
            layerRefs.current[i] = el;
          }}
          className={`hx-parallax-layer absolute inset-0 ${layer.className || ""}`}
          style={{ willChange: reduced ? undefined : "transform", zIndex: i }}
        >
          {layer.content}
        </div>
      ))}
    </div>
  );
}
