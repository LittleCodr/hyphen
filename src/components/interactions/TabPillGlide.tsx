"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Tab pill glide — the indicator's leading edge departs before the trailing
 * edge catches up, so the pill stretches through the move and settles. Built by
 * animating left and width on different delays rather than a single transform.
 */
export function TabPillGlide({
  tabs,
  value,
  onChange,
  className = "",
}: {
  tabs: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
  className?: string;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);
  const prevIndex = useRef(0);

  const activeIndex = Math.max(0, tabs.findIndex((t) => t.id === value));
  const movingRight = activeIndex > prevIndex.current;

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const el = list.querySelectorAll<HTMLButtonElement>("[role='tab']")[activeIndex];
    if (!el) return;
    setPill({ left: el.offsetLeft, width: el.offsetWidth });
    prevIndex.current = activeIndex;
  }, [activeIndex, tabs.length]);

  return (
    <div
      ref={listRef}
      role="tablist"
      className={`relative inline-flex items-center gap-1 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-bg-well)] p-1 ${className}`}
    >
      {pill ? (
        <span
          aria-hidden="true"
          className="absolute top-1 bottom-1 rounded-full bg-[var(--color-bg-card)] shadow-[var(--shadow-soft)]"
          style={{
            left: pill.left,
            width: pill.width,
            // The edge that leads the move transitions first.
            transition: movingRight
              ? "width var(--dur-base) var(--ease-out-expo) 0ms, left var(--dur-base) var(--ease-out-expo) 70ms"
              : "left var(--dur-base) var(--ease-out-expo) 0ms, width var(--dur-base) var(--ease-out-expo) 70ms",
          }}
        />
      ) : null}

      {tabs.map((tab) => {
        const selected = tab.id === value;
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => {
              const i = tabs.findIndex((t) => t.id === value);
              if (e.key === "ArrowRight") onChange(tabs[(i + 1) % tabs.length]!.id);
              if (e.key === "ArrowLeft")
                onChange(tabs[(i - 1 + tabs.length) % tabs.length]!.id);
            }}
            className="relative z-10 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors"
            style={{
              color: selected
                ? "var(--color-ink-primary)"
                : "var(--color-ink-muted)",
            }}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
