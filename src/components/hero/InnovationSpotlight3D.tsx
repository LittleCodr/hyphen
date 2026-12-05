"use client";

import Link from "next/link";
import { ArrowRight, Box } from "lucide-react";
import { ProductBottle3D } from "@/components/three/ProductBottle3D";
import { assetPath } from "@/lib/utils/paths";

export function InnovationSpotlight3D() {
  return (
    <section className="py-14 lg:py-20">
      <div className="container-editorial">
        <div className="grid grid-cols-1 items-center gap-10 rounded-3xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-clinical)] p-6 sm:p-10 lg:grid-cols-12 lg:p-12">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-accent-cobalt)] shadow-xs">
              <Box className="h-3.5 w-3.5" /> Interactive 3D Packaging View
            </div>
            <h2 className="mt-4 font-display text-[var(--text-h1)] font-semibold leading-tight text-[#121212]">
              10% Vitamin C + 1% [Vit E &amp; Ferulic Acid]
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
              In-vivo tested serum formulated to brighten dullness, reduce acne marks, and defend against UV oxidative damage. Rotate the interactive 3D bottle or view the full specification.
            </p>
            <div className="mt-6 grid grid-cols-3 gap-3">
              <div className="rounded-2xl bg-white p-4">
                <p className="font-display text-lg font-semibold text-[#121212]">10%</p>
                <p className="text-xs text-[var(--color-ink-muted)]">Vitamin C</p>
              </div>
              <div className="rounded-2xl bg-white p-4">
                <p className="font-display text-lg font-semibold text-[#121212]">1%</p>
                <p className="text-xs text-[var(--color-ink-muted)]">Vit E + Ferulic</p>
              </div>
              <div className="rounded-2xl bg-white p-4">
                <p className="font-display text-lg font-semibold text-[#121212]">₹575</p>
                <p className="text-xs text-[var(--color-ink-muted)]">20 ml Pack</p>
              </div>
            </div>
            <div className="mt-7">
              <Link
                href="/products/10-vitamin-c-serum-with-1-vitamin-e-ferulic-acid-clinically-tested"
                className="inline-flex items-center gap-2 rounded-full bg-[#121212] px-6 py-3.5 text-xs font-semibold tracking-wide text-white transition-colors hover:bg-[var(--color-accent-cobalt)]"
              >
                Inspect Formula <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="relative h-[360px] w-full overflow-hidden rounded-2xl border border-[var(--color-border-subtle)] bg-white shadow-[var(--shadow-soft)] sm:h-[420px] lg:col-span-6">
            <ProductBottle3D
              modelType="dropper"
              accentHex="#E7A95A"
              fallbackImageUrl={assetPath("/assets/products/10-vitamin-c-serum-with-1-vitamin-e-ferulic-acid-clinically-tested/main.jpg")}
              fallbackAlt="10% Vitamin C Serum 3D Studio View"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
