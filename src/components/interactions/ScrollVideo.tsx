"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "./useReducedMotion";

/**
 * Scroll-scrubbed video. The scroll position drives currentTime rather than
 * playback, so the clip reads as a timeline the visitor is dragging.
 *
 * Seeking is the expensive part, so writes are coalesced into one rAF and
 * skipped while the decoder is still catching up on the previous seek.
 */
export function ScrollVideo({
  src,
  poster,
  className = "",
  height = "260dvh",
  children,
}: {
  src: string;
  poster?: string;
  className?: string;
  height?: string;
  children?: React.ReactNode;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const host = hostRef.current;
    const video = videoRef.current;
    if (!host || !video) return;

    let frame = 0;
    let seeking = false;
    let duration = 0;

    const onMeta = () => {
      duration = video.duration || 0;
    };
    video.addEventListener("loadedmetadata", onMeta);
    if (video.readyState >= 1) onMeta();

    const onSeeked = () => {
      seeking = false;
    };
    video.addEventListener("seeked", onSeeked);

    const write = () => {
      frame = 0;
      if (!duration || seeking) return;
      const rect = host.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      if (scrollable <= 0) return;
      const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
      const target = progress * duration;
      if (Math.abs(target - video.currentTime) < 1 / 30) return;
      seeking = true;
      video.currentTime = target;
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(write);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      video.removeEventListener("loadedmetadata", onMeta);
      video.removeEventListener("seeked", onSeeked);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reduced]);

  return (
    <div ref={hostRef} className={`relative ${className}`} style={{ height }}>
      <div className="sticky top-0 h-[100dvh] overflow-hidden">
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
          className="h-full w-full object-cover"
        />
        <div className="grain-overlay" aria-hidden="true" />
        {children ? (
          <>
            {/* Scrim: the caption has to stay legible over every frame, and the
                clip's own brightness swings as it scrubs. */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[oklch(17.8%_0_0_/_0.45)]"
            />
            <div className="absolute inset-0 grid place-items-center">{children}</div>
          </>
        ) : null}
      </div>
    </div>
  );
}
