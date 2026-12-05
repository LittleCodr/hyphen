import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getConcernBySlug,
  listActiveProducts,
  listConcerns,
} from "@/lib/firestore/repository";
import { ProductCard } from "@/components/products/ProductCard";

export async function generateStaticParams() {
  const list = await listConcerns();
  return list.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const concern = await getConcernBySlug(slug);
  if (!concern) return { title: "Concern Not Found" };
  return {
    title: `${concern.name} Skincare`,
    description: concern.description,
    alternates: { canonical: `/concerns/${concern.slug}` },
  };
}

export default async function ConcernPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [concern, products, allConcerns] = await Promise.all([
    getConcernBySlug(slug),
    listActiveProducts(),
    listConcerns(),
  ]);
  if (!concern) notFound();

  const matching = products.filter((p) => p.concernIds.includes(concern.id));

  return (
    <div>
      <section className="border-b border-[var(--color-border-subtle)] bg-gradient-to-br from-[#EEF4FF] via-[#FFFDF8] to-[#FCE7F3]/50 py-12 lg:py-16">
        <div className="container-editorial">
          <span className="inline-block rounded-full bg-white px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-cobalt)] shadow-xs">
            Skin Concern Protocol
          </span>
          <h1 className="mt-3 font-display text-[var(--text-h1)] font-semibold text-[#121212]">
            {concern.name}
          </h1>
          <p className="mt-3 max-w-2xl text-base font-medium text-[#121212]">
            {concern.headline}
          </p>
          <p className="mt-2 max-w-2xl text-sm text-[var(--color-ink-secondary)]">
            {concern.description}
          </p>
        </div>
      </section>

      <section className="container-editorial py-12">
        <div className="mb-8 flex flex-wrap gap-2">
          {allConcerns.map((c) => (
            <Link
              key={c.id}
              href={`/concerns/${c.slug}`}
              className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                c.id === concern.id
                  ? "border-[#121212] bg-[#121212] text-white"
                  : "border-[var(--color-border-subtle)] bg-white text-[#121212] hover:border-[#121212]"
              }`}
            >
              {c.name}
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {matching.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
