import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { assetPath } from "@/lib/utils/paths";

export const metadata: Metadata = {
  title: "About HYPHEN — Co-Founded by Kriti Sanon",
  description:
    "Hyphen, co-founded by Kriti Sanon, brings result-driven skincare solutions in every bottle. Clean, 100% Vegan, PETA certified, Zero Plastic Footprint.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="container-editorial py-14 lg:py-20">
      <div className="grid grid-cols-1 items-center gap-10 rounded-3xl border border-[var(--color-border-subtle)] bg-white p-6 shadow-[var(--shadow-soft)] sm:p-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <span className="inline-block rounded-full bg-[var(--color-bg-pink)] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#121212]">
            Co-Founded by Kriti Sanon
          </span>
          <h1 className="mt-4 font-display text-[var(--text-h1)] font-semibold text-[#121212]">
            Science-Backed Actives. Clean, 100% Vegan, Have It All.
          </h1>
          <p className="mt-6 text-base leading-relaxed text-[var(--color-ink-secondary)]">
            Hyphen, co-founded by Kriti Sanon, brings result-driven skincare solutions in every bottle—combining clinically proven actives with natural, everyday essentials.
          </p>
          <p className="mt-4 text-base leading-relaxed text-[var(--color-ink-secondary)]">
            Every formulation is 100% Vegan, PETA certified, and engineered with a Zero Plastic Footprint commitment across India.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/shop"
              className="inline-block rounded-full bg-[var(--color-accent-lime)] px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-[#121212] hover:bg-[var(--color-accent-lime-hover)]"
            >
              Explore All 68 Formulas
            </Link>
            <Link
              href="/collections/bestsellers"
              className="inline-block rounded-full border border-[#121212] px-7 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#121212] hover:bg-[#121212] hover:text-white"
            >
              Shop Bestsellers
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-well)]">
            <Image
              src={assetPath(
                "/assets/founders/authorized-brand-imagery/kriti-sanon-campaign-desktop.webp"
              )}
              alt="HYPHEN — Co-Founded by Kriti Sanon"
              fill
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
