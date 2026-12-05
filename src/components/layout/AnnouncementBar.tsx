"use client";

import Link from "next/link";
import { useState } from "react";
import { X } from "lucide-react";

const MESSAGES = [
  { text: "Complimentary shipping on orders above ₹499 • Use code GLOW10 for 10% off", href: "/shop" },
  { text: "Clinical actives formulated for Indian skin & humidity", href: "/collections/bestsellers" },
];

export function AnnouncementBar() {
  const [dismissed, setDismissed] = useState(false);
  const [index, setIndex] = useState(0);

  if (dismissed) return null;

  const current = MESSAGES[index]!;

  return (
    <div className="relative bg-[#121212] text-white">
      <div className="container-editorial flex h-9 items-center justify-between text-xs tracking-wide">
        <button
          type="button"
          onClick={() => setIndex((prev) => (prev + 1) % MESSAGES.length)}
          aria-label="Next announcement"
          className="hidden text-white/60 hover:text-white sm:inline-block"
        >
          ‹
        </button>
        <Link
          href={current.href}
          className="mx-auto truncate text-center font-medium tracking-[0.04em] hover:underline"
        >
          {current.text}
        </Link>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss announcement"
          className="ml-2 text-white/70 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
