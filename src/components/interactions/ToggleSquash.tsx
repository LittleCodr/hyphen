"use client";

import { useRef, useState } from "react";

/**
 * Toggle squash — the knob stretches along its direction of travel while
 * sliding and lands round, which reads as weight rather than a sprite moving.
 */
export function ToggleSquash({
  checked,
  onChange,
  label,
  className = "",
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  className?: string;
}) {
  const [sliding, setSliding] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const toggle = () => {
    onChange(!checked);
    setSliding(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setSliding(false), 190);
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={toggle}
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors ${className}`}
      style={{
        background: checked ? "var(--brand-main)" : "var(--color-bg-well)",
        borderColor: checked
          ? "transparent"
          : "var(--color-border-medium)",
      }}
    >
      <span
        aria-hidden="true"
        className="absolute h-5 rounded-full bg-[var(--color-bg-card)] shadow-[var(--shadow-soft)]"
        style={{
          // Squash: widen mid-travel, then settle back to a circle.
          width: sliding ? "1.85rem" : "1.25rem",
          left: checked ? undefined : "0.2rem",
          right: checked ? "0.2rem" : undefined,
          transition:
            "width 190ms var(--ease-spring), left 260ms var(--ease-spring), right 260ms var(--ease-spring)",
        }}
      />
    </button>
  );
}
