"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Sparkles, X } from "lucide-react";

const MESSAGES = [
  {
    text: "Complimentary shipping on orders above ₹499 • Use code GLOW10 for 10% off",
    href: "/shop",
  },
  {
    text: "Science-backed actives, 100% Vegan & PETA certified • Shop New Launches",
    href: "/collections/new-launch",
  },
  {
    text: "Flat ₹100 off on orders above ₹999 • Use code HYPHEN100",
    href: "/collections/bestsellers",
  },
];

export function AnnouncementBar() {
  const [dismissed, setDismissed] = useState(false);
  const [index, setIndex] = useState(0);

  if (dismissed) return null;

  const current = MESSAGES[index]!;

  return (
    <div className="relative bg-[#141414] text-white">
      <div className="container-editorial flex h-9 items-center justify-between gap-2 text-[11px] sm:text-xs">
        <button
          type="button"
          onClick={() =>
            setIndex((prev) => (prev - 1 + MESSAGES.length) % MESSAGES.length)
          }
          aria-label="Previous announcement"
          className="hidden h-7 w-7 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white sm:inline-flex"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>

        <Link
          href={current.href}
          className="mx-auto inline-flex items-center gap-2 truncate text-center font-medium tracking-wide text-white/95 hover:text-[#d8f151]"
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#d8f151]" />
          <span className="truncate">{current.text}</span>
        </Link>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setIndex((prev) => (prev + 1) % MESSAGES.length)}
            aria-label="Next announcement"
            className="hidden h-7 w-7 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white sm:inline-flex"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss announcement"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
