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
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-slate-dark)]">
            Co-Founded by Kriti Sanon
          </p>
          <h1 className="mt-3 font-display text-[var(--text-h1)] font-medium text-[#121212]">
            Science-Backed Actives. Clean, 100% Vegan, Have It All.
          </h1>
          <p className="mt-6 text-base leading-relaxed text-[var(--color-ink-secondary)]">
            Hyphen, co-founded by Kriti Sanon, brings result-driven skincare solutions in every bottle—combining clinically proven actives with natural, everyday essentials.
          </p>
          <p className="mt-4 text-base leading-relaxed text-[var(--color-ink-secondary)]">
            Every formulation is 100% Vegan, PETA certified, and engineered with a Zero Plastic Footprint commitment across India.
          </p>
          <div className="mt-8">
            <Link
              href="/shop"
              className="inline-block bg-[#121212] px-6 py-3.5 text-xs font-medium uppercase tracking-wider text-white"
            >
              Explore All 68 Formulas
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative aspect-[16/10] w-full overflow-hidden border border-[var(--color-border-subtle)] bg-[#F3F3F3]">
            <Image
              src={assetPath("/assets/founders/authorized-brand-imagery/kriti-sanon-campaign-desktop.webp")}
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
