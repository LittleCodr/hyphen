import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { listPublishedArticles } from "@/lib/firestore/repository";
import { assetPath } from "@/lib/utils/paths";

export const metadata: Metadata = {
  title: "Skin School — Editorial & Formulation Guides",
  description:
    "Science-backed skincare education: ingredient guides, barrier repair protocols, and routine layering.",
  alternates: { canonical: "/editorial" },
};

export default async function EditorialIndexPage() {
  const articles = await listPublishedArticles();

  return (
    <div>
      <section className="border-b border-[var(--color-border-subtle)] bg-gradient-to-br from-[#FEF9DB]/70 via-[#FFFDF8] to-[#EEF4FF] py-12 lg:py-16">
        <div className="container-editorial">
          <span className="inline-block rounded-full bg-white px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-cobalt)] shadow-xs">
            Skin School
          </span>
          <h1 className="mt-3 font-display text-[var(--text-h1)] font-semibold text-[#121212]">
            Formulation Notes &amp; Guides
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--color-ink-secondary)]">
            Evidence-led skincare guides on active concentrations, barrier health, and daily photoprotection.
          </p>
        </div>
      </section>

      <section className="container-editorial py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {articles.map((art) => (
            <Link
              key={art.id}
              href={`/editorial/${art.slug}`}
              className="group flex flex-col overflow-hidden rounded-3xl border border-[var(--color-border-subtle)] bg-white shadow-[var(--shadow-soft)] transition-all hover:-translate-y-1 hover:shadow-[var(--shadow-elevated)]"
            >
              {art.imageUrl && (
                <div className="relative aspect-[16/9] bg-[var(--color-bg-well)]">
                  <Image
                    src={assetPath(art.imageUrl)}
                    alt={art.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              )}
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <span className="inline-block rounded-full bg-[var(--color-bg-warm)] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#121212]">
                    {art.category} • {art.readTimeMinutes} min read
                  </span>
                  <h2 className="mt-3 font-display text-xl font-semibold text-[#121212] group-hover:text-[var(--color-accent-cobalt)]">
                    {art.title}
                  </h2>
                  <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
                    {art.excerpt}
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#121212]">
                  Read Article <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
