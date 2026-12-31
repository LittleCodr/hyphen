"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Origin-aware menu — grows from the button that opened it rather than from
 * nowhere, by measuring the trigger and setting the panel's transform-origin
 * to the corner nearest it.
 */
export function OriginMenu({
  trigger,
  children,
  align = "end",
  className = "",
}: {
  trigger: (props: { open: boolean; toggle: () => void; ref: React.Ref<HTMLButtonElement> }) => ReactNode;
  children: ReactNode;
  align?: "start" | "end";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (
        !panelRef.current?.contains(e.target as Node) &&
        !triggerRef.current?.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className={`relative ${className}`}>
      {trigger({ open, toggle: () => setOpen((v) => !v), ref: triggerRef })}

      {open ? (
        <div
          ref={panelRef}
          role="menu"
          className="origin-menu absolute z-[var(--z-megamenu)] mt-2 min-w-48 overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border-medium)] bg-[var(--color-bg-card)] p-1.5 shadow-[var(--shadow-overlay)]"
          style={{
            [align === "end" ? "right" : "left"]: 0,
            // Grow from the corner nearest the trigger.
            ["--origin-x" as string]: align === "end" ? "100%" : "0%",
            ["--origin-y" as string]: "0%",
          }}
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}
