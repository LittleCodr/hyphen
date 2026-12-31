"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";

/**
 * Hold to confirm — a destructive action that needs sustained intent. Release
 * early and the fill drains back, so a mis-tap costs nothing. Keyboard users
 * hold Enter or Space; reduced-motion users get a plain confirm step.
 */
export function HoldToConfirm({
  onConfirm,
  holdMs = 1100,
  children,
  confirmLabel = "Hold to delete",
  className = "",
}: {
  onConfirm: () => void;
  holdMs?: number;
  children?: ReactNode;
  confirmLabel?: string;
  className?: string;
}) {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const rafRef = useRef(0);
  const startRef = useRef(0);
  const holdingRef = useRef(false);

  const stop = useCallback(() => {
    holdingRef.current = false;
    cancelAnimationFrame(rafRef.current);

    // Drain back rather than snapping to zero.
    const drainFrom = performance.now();
    const initial = progress;
    const drain = (t: number) => {
      const p = Math.max(0, initial - (t - drainFrom) / 320);
      setProgress(p);
      if (p > 0) rafRef.current = requestAnimationFrame(drain);
    };
    if (initial > 0) rafRef.current = requestAnimationFrame(drain);
  }, [progress]);

  const start = useCallback(() => {
    if (done) return;
    if (prefersReducedMotion()) {
      setDone(true);
      onConfirm();
      return;
    }
    holdingRef.current = true;
    startRef.current = performance.now();

    const tick = (t: number) => {
      if (!holdingRef.current) return;
      const p = Math.min(1, (t - startRef.current) / holdMs);
      setProgress(p);
      if (p >= 1) {
        holdingRef.current = false;
        setDone(true);
        onConfirm();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [done, holdMs, onConfirm]);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  return (
    <button
      type="button"
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && !e.repeat) {
          e.preventDefault();
          start();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === "Enter" || e.key === " ") stop();
      }}
      aria-label={confirmLabel}
      className={`relative select-none overflow-hidden rounded-full border border-[var(--color-status-error)]/40 px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-status-error)] ${className}`}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 origin-left bg-[var(--color-status-error)]"
        style={{ transform: `scaleX(${progress})`, opacity: 0.16 }}
      />
      <span className="relative">
        {done ? "Deleted" : children ?? confirmLabel}
      </span>
      <span className="sr-only" aria-live="polite">
        {done ? "Deleted" : progress > 0 ? `Holding ${Math.round(progress * 100)} percent` : ""}
      </span>
    </button>
  );
}
