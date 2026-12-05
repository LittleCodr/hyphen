"use client";

import Link from "next/link";
import { ArrowRight, Box } from "lucide-react";
import { ProductBottle3D } from "@/components/three/ProductBottle3D";
import { assetPath } from "@/lib/utils/paths";

export function InnovationSpotlight3D() {
  return (
    <section className="py-16 lg:py-24">
      <div className="container-editorial grid grid-cols-1 items-center gap-10 border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] p-6 sm:p-10 lg:grid-cols-12 lg:p-12">
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#121212]">
            <Box className="h-3.5 w-3.5" /> Interactive 3D Formulation View
          </div>
          <h2 className="mt-4 font-display text-[var(--text-h1)] font-medium leading-tight text-[#121212]">
            10% Vitamin C + 1% Vit E & Ferulic Acid
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
            Housed in UV-shielded amber-tinted glass to preserve antioxidant potency. Rotate the 3D bottle to inspect the packaging architecture, or explore the full ingredient breakdown.
          </p>
          <div className="mt-6 grid grid-cols-3 gap-4 border-y border-[var(--color-border-subtle)] py-4">
            <div>
              <p className="font-display text-lg font-semibold text-[#121212]">10%</p>
              <p className="text-xs text-[var(--color-ink-muted)]">Ethyl Ascorbic</p>
            </div>
            <div>
              <p className="font-display text-lg font-semibold text-[#121212]">1%</p>
              <p className="text-xs text-[var(--color-ink-muted)]">Vit E + Ferulic</p>
            </div>
            <div>
              <p className="font-display text-lg font-semibold text-[#121212]">pH 4.2</p>
              <p className="text-xs text-[var(--color-ink-muted)]">Skin-Balanced</p>
            </div>
          </div>
          <div className="mt-6">
            <Link
              href="/products/10-vitamin-c-serum-with-1-vitamin-e-ferulic-acid-clinically-tested"
              className="inline-flex items-center gap-2 bg-[#121212] px-6 py-3.5 text-xs font-medium uppercase tracking-wider text-white hover:bg-[#2a2a2a]"
            >
              Inspect Formula <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="relative h-[360px] w-full border border-[var(--color-border-subtle)] bg-white sm:h-[420px] lg:col-span-6">
          <ProductBottle3D
            modelType="dropper"
            accentHex="#E7A95A"
            fallbackImageUrl={assetPath("/assets/products/10-vitamin-c-serum-with-1-vitamin-e-ferulic-acid-clinically-tested/main.jpg")}
            fallbackAlt="10% Vitamin C Serum 3D Studio View"
          />
        </div>
      </div>
    </section>
  );
}
