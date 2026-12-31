"use client";

import { Check, Loader2 } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

export type MorphState = "idle" | "loading" | "success";

/**
 * Button morph + button-to-progress.
 *
 * The button shows its own state so nobody taps twice: it disables on the first
 * press, narrows to a disc while working, optionally becomes a determinate bar,
 * then resolves to a tick before returning to its label. Icons crossfade
 * through a blur so the swap reads as one object changing.
 */
export function MorphButton({
  state,
  idleLabel,
  loadingLabel = "Working...",
  successLabel = "Done",
  progress,
  onClick,
  disabled,
  className = "",
  icon,
}: {
  state: MorphState;
  idleLabel: ReactNode;
  loadingLabel?: string;
  successLabel?: string;
  /** 0..1 — renders a determinate fill instead of a spinner. */
  progress?: number;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  icon?: ReactNode;
}) {
  const [width, setWidth] = useState<number | null>(null);
  const ref = useRef<HTMLButtonElement>(null);

  // Capture the resting width so the morph has something to return to.
  useEffect(() => {
    if (state === "idle" && ref.current) {
      setWidth(ref.current.offsetWidth);
    }
  }, [state, idleLabel]);

  const busy = state === "loading";
  const determinate = busy && typeof progress === "number";

  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      disabled={disabled || busy}
      aria-busy={busy}
      aria-live="polite"
      className={`relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full bg-[var(--brand-main)] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-ink-primary)] disabled:cursor-not-allowed ${className}`}
      style={{
        width: busy && !determinate && width ? `${Math.min(width, 56)}px` : undefined,
        paddingInline: busy && !determinate ? 0 : undefined,
        transition:
          "width var(--dur-slow) var(--ease-out-expo), padding var(--dur-slow) var(--ease-out-expo), background-color var(--dur-base) var(--ease-out-soft)",
      }}
    >
      {/* Determinate fill: the button itself becomes the progress bar. */}
      {determinate ? (
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 origin-left bg-[var(--brand-accent)]/35"
          style={{
            width: `${Math.round((progress ?? 0) * 100)}%`,
            transition: "width var(--dur-base) var(--ease-out-soft)",
          }}
        />
      ) : null}

      <span className="icon-swap relative h-4 w-4">
        <Loader2
          className="h-4 w-4 animate-spin"
          data-state={busy && !determinate ? "in" : "out"}
        />
        <Check className="h-4 w-4" data-state={state === "success" ? "in" : "out"} />
        <span data-state={state === "idle" ? "in" : "out"}>{icon}</span>
      </span>

      <span
        className="relative whitespace-nowrap"
        style={{
          opacity: busy && !determinate ? 0 : 1,
          transition: "opacity var(--dur-fast) var(--ease-out-soft)",
        }}
      >
        {state === "success" ? successLabel : busy ? loadingLabel : idleLabel}
      </span>
    </button>
  );
}
