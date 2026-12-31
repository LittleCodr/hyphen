"use client";

import { type ReactNode } from "react";

export interface StickySection {
  id: string;
  title: string;
  body: ReactNode;
}

/**
 * Sticky titles — each section heading pins under the header and the next
 * section's heading pushes it away, so the headings stack as you read.
 */
export function StickyTitles({
  sections,
  className = "",
}: {
  sections: StickySection[];
  className?: string;
}) {
  return (
    <div className={className}>
      {sections.map((section, i) => (
        <section key={section.id} id={section.id} className="relative">
          <h3
            className="sticky z-[var(--z-sticky)] flex items-baseline gap-3 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-primary)]/92 py-4 font-display text-[var(--text-h3)] backdrop-blur-md"
            style={{ top: `calc(var(--header-h, 72px) + ${i * 2.75}rem)` }}
          >
            <span className="text-xs tabular-nums text-[var(--color-ink-muted)]">
              {String(i + 1).padStart(2, "0")}
            </span>
            {section.title}
          </h3>
          <div className="reveal-up py-8">{section.body}</div>
        </section>
      ))}
    </div>
  );
}
