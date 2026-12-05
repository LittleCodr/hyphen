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
      <section className="border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] py-12 lg:py-16">
        <div className="container-editorial">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-slate-dark)]">
            Skin School
          </p>
          <h1 className="mt-2 font-display text-[var(--text-h1)] font-medium text-[#121212]">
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
              className="group flex flex-col border border-[var(--color-border-subtle)] bg-white"
            >
              {art.imageUrl && (
                <div className="relative aspect-[16/9] bg-[var(--color-bg-clinical)]">
                  <Image src={assetPath(art.imageUrl)} alt={art.title} fill className="object-cover" />
                </div>
              )}
              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--color-accent-slate-dark)]">
                    {art.category} • {art.readTimeMinutes} min read
                  </p>
                  <h2 className="mt-2 font-display text-xl font-medium text-[#121212] group-hover:underline">
                    {art.title}
                  </h2>
                  <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">{art.excerpt}</p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#121212]">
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
