"use client";

import { useRef, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";

/**
 * Velocity tilt — a draggable surface that swings by how fast it is actually
 * being moved, not merely how far. Velocity is sampled per pointer event and
 * decays back to rest on release.
 */
export function VelocityTilt({
  children,
  maxTilt = 16,
  className = "",
}: {
  children: ReactNode;
  maxTilt?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const last = useRef({ x: 0, t: 0 });
  const velocity = useRef(0);
  const raf = useRef(0);

  const render = () => {
    const el = ref.current;
    if (!el) return;
    const tilt = Math.max(-maxTilt, Math.min(maxTilt, velocity.current * 0.9));
    el.style.transform = `perspective(900px) rotateY(${tilt}deg) rotateX(${-Math.abs(tilt) * 0.18}deg)`;

    velocity.current *= 0.9;
    if (Math.abs(velocity.current) > 0.05) {
      raf.current = requestAnimationFrame(render);
    } else {
      velocity.current = 0;
      el.style.transform = "perspective(900px) rotateY(0deg) rotateX(0deg)";
    }
  };

  const onDown = (e: React.PointerEvent) => {
    if (prefersReducedMotion()) return;
    dragging.current = true;
    last.current = { x: e.clientX, t: performance.now() };
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const onMove = (e: React.PointerEvent) => {
    if (!dragging.current) return;
    const now = performance.now();
    const dt = Math.max(1, now - last.current.t);
    velocity.current = ((e.clientX - last.current.x) / dt) * 16;
    last.current = { x: e.clientX, t: now };
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(render);
  };

  const onUp = () => {
    dragging.current = false;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(render);
  };

  return (
    <div
      ref={ref}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      className={`touch-pan-y will-change-transform ${className}`}
      style={{ transition: "transform 120ms linear" }}
    >
      {children}
    </div>
  );
}
