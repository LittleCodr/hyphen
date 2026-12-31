"use client";

import Link from "next/link";
import { useRef, useState } from "react";

export interface LogoMenuItem {
  label: string;
  href: string;
  /** Inline SVG mark or <Image>; falls back to the first letter. */
  mark?: React.ReactNode;
}

/**
 * Logo menu — a horizontal rail of marks where the hovered item expands to
 * reveal its label and the rest compress. Driven by flex-grow so the row never
 * reflows the page around it.
 */
export function LogoMenu({
  items,
  className = "",
}: {
  items: LogoMenuItem[];
  className?: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const navRef = useRef<HTMLElement>(null);

  return (
    <nav
      ref={navRef}
      aria-label="Featured collections"
      className={`flex w-full items-stretch gap-2 ${className}`}
      onMouseLeave={() => setActive(null)}
    >
      {items.map((item, i) => {
        const isActive = active === i;
        return (
          <Link
            key={item.href}
            href={item.href}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            className="group relative flex min-w-0 items-center justify-center overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-card)] px-4 py-5 text-[var(--color-ink-primary)]"
            style={{
              flexGrow: isActive ? 2.6 : 1,
              flexBasis: 0,
              transition:
                "flex-grow var(--dur-slow) var(--ease-out-expo), background-color var(--dur-base) var(--ease-out-soft)",
            }}
          >
            <span className="flex items-center gap-3">
              <span className="grid h-7 w-7 shrink-0 place-items-center text-[var(--color-ink-secondary)]">
                {item.mark ?? (
                  <span className="font-display text-base">{item.label.charAt(0)}</span>
                )}
              </span>
              <span
                className="whitespace-nowrap text-xs font-medium uppercase tracking-[0.14em]"
                style={{
                  maxWidth: isActive ? "14rem" : 0,
                  opacity: isActive ? 1 : 0,
                  transition:
                    "max-width var(--dur-slow) var(--ease-out-expo), opacity var(--dur-base) var(--ease-out-soft)",
                }}
              >
                {item.label}
              </span>
            </span>
            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-[var(--brand-main)]"
              style={{
                transform: `scaleX(${isActive ? 1 : 0})`,
                transition: "transform var(--dur-base) var(--ease-out-expo)",
              }}
            />
          </Link>
        );
      })}
    </nav>
  );
}
