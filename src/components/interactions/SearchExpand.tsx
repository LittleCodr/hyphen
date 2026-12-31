"use client";

import { Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/**
 * Search expand — the icon unrolls into the field and the sibling content
 * slides aside, instead of a panel appearing over the top of the header.
 */
export function SearchExpand({
  onSubmit,
  placeholder = "Search products",
  className = "",
}: {
  onSubmit: (q: string) => void;
  placeholder?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (q.trim()) onSubmit(q.trim());
      }}
      className={`relative flex items-center justify-end ${className}`}
    >
      <div
        className="flex items-center overflow-hidden rounded-full border bg-[var(--color-bg-card)]"
        style={{
          width: open ? "min(18rem, 60vw)" : "2.25rem",
          borderColor: open
            ? "var(--color-border-strong)"
            : "var(--color-border-subtle)",
          transition:
            "width var(--dur-slow) var(--ease-out-expo), border-color var(--dur-base) var(--ease-out-soft)",
        }}
      >
        <button
          type={open ? "submit" : "button"}
          onClick={() => !open && setOpen(true)}
          aria-label={open ? "Submit search" : "Open search"}
          aria-expanded={open}
          className="grid h-9 w-9 shrink-0 place-items-center text-[var(--color-ink-secondary)]"
        >
          <Search className="h-4 w-4" />
        </button>

        <input
          ref={inputRef}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onBlur={() => !q && setOpen(false)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setQ("");
              setOpen(false);
            }
          }}
          placeholder={placeholder}
          aria-label={placeholder}
          tabIndex={open ? 0 : -1}
          className="min-w-0 flex-1 bg-transparent pr-2 text-sm outline-none placeholder:text-[var(--color-ink-muted)]"
          style={{
            opacity: open ? 1 : 0,
            transition: "opacity var(--dur-base) var(--ease-out-soft) 80ms",
          }}
        />

        {open && q ? (
          <button
            type="button"
            onClick={() => {
              setQ("");
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="grid h-9 w-8 shrink-0 place-items-center text-[var(--color-ink-muted)]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>
    </form>
  );
}
