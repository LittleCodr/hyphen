"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

/**
 * Quick view — an origin-aware dialog that grows from the card that opened it,
 * so the panel is visibly the same object as the tile.
 *
 * Focus is trapped while open, Escape closes, and focus returns to the opener.
 */
export function QuickView({
  open,
  onClose,
  originRect,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  /** Bounding box of the element that opened it, for the grow origin. */
  originRect?: DOMRect | null;
  title: string;
  children: ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<Element | null>(null);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    openerRef.current = document.activeElement;
    const panel = panelRef.current;
    panel?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panel) return;
      const focusables = panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;
      const first = focusables[0]!;
      const last = focusables[focusables.length - 1]!;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      (openerRef.current as HTMLElement | null)?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  // Grow from the opener's centre, expressed as a viewport percentage.
  const originX = originRect
    ? `${((originRect.left + originRect.width / 2) / window.innerWidth) * 100}%`
    : "50%";
  const originY = originRect
    ? `${((originRect.top + originRect.height / 2) / window.innerHeight) * 100}%`
    : "50%";

  return (
    <div
      className="fixed inset-0 z-[var(--z-modal)] grid place-items-center p-4"
      style={{
        background: "oklch(17.8% 0 0 / 0.5)",
        backdropFilter: "blur(6px)",
        animation: "fade-in var(--dur-base) var(--ease-out-soft) both",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="card-outer w-full max-w-3xl overflow-hidden p-[var(--pad-card-lg)] shadow-[var(--shadow-overlay)] outline-none"
        style={{
          borderRadius: "var(--radius-xl)",
          transformOrigin: `${originX} ${originY}`,
          animation: "quickview-open var(--dur-slow) var(--ease-out-expo) both",
          maxHeight: "min(88dvh, 860px)",
          overflowY: "auto",
        }}
      >
        <h2 id={titleId} className="sr-only">
          {title}
        </h2>
        {children}
      </div>
    </div>
  );
}
