import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getIngredientBySlug,
  listActiveProducts,
  listIngredients,
} from "@/lib/firestore/repository";
import { ProductCard } from "@/components/products/ProductCard";

export async function generateStaticParams() {
  const list = await listIngredients();
  return list.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const ing = await getIngredientBySlug(slug);
  if (!ing) return { title: "Ingredient Not Found" };
  return {
    title: `${ing.name} Skincare Guide`,
    description: ing.summary,
    alternates: { canonical: `/ingredients/${ing.slug}` },
  };
}

export default async function IngredientPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [ingredient, products, allIngredients] = await Promise.all([
    getIngredientBySlug(slug),
    listActiveProducts(),
    listIngredients(),
  ]);
  if (!ingredient) notFound();

  const matching = products.filter((p) => p.ingredientIds.includes(ingredient.id));

  return (
    <div>
      <section className="border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-warm)] py-12 lg:py-16">
        <div className="container-editorial">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-slate-dark)]">
            Ingredient Guide • {ingredient.concentrationRange}
          </p>
          <h1 className="mt-2 font-display text-[var(--text-h1)] font-medium text-[#121212]">
            {ingredient.name}
          </h1>
          <p className="mt-1 text-xs font-mono text-[var(--color-ink-muted)]">
            {ingredient.scientificName}
          </p>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--color-ink-secondary)]">
            {ingredient.howItWorks}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {ingredient.idealFor.map((tag) => (
              <span key={tag} className="bg-white px-3 py-1 text-xs font-medium text-[#121212]">
                {tag}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="container-editorial py-12">
        <div className="mb-8 flex flex-wrap gap-2">
          {allIngredients.map((i) => (
            <Link
              key={i.id}
              href={`/ingredients/${i.slug}`}
              className={`border px-3.5 py-2 text-xs font-medium ${
                i.id === ingredient.id
                  ? "border-[#121212] bg-[#121212] text-white"
                  : "border-[var(--color-border-subtle)] bg-white text-[#121212]"
              }`}
            >
              {i.name}
            </Link>
          ))}
        </div>

        <h2 className="font-display text-xl font-medium">
          Formulas Featuring {ingredient.name}
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {matching.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
