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
      <section className="border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-clinical)] py-12 lg:py-16">
        <div className="container-editorial">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-slate-dark)]">
            Skin Concern Protocol
          </p>
          <h1 className="mt-2 font-display text-[var(--text-h1)] font-medium text-[#121212]">
            {concern.name}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#121212]">{concern.headline}</p>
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
              className={`border px-3.5 py-2 text-xs font-medium ${
                c.id === concern.id
                  ? "border-[#121212] bg-[#121212] text-white"
                  : "border-[var(--color-border-subtle)] bg-white text-[#121212]"
              }`}
            >
              {c.name}
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {matching.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
