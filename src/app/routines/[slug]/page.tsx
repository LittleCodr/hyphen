import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getRoutineBySlug,
  listActiveProducts,
  listConcerns,
  listIngredients,
  listRoutines,
} from "@/lib/firestore/repository";
import { ProductCard } from "@/components/products/ProductCard";
import { buildBreadcrumbSchema, buildHowToSchema } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateStaticParams() {
  const list = await listRoutines();
  return list.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const rt = await getRoutineBySlug(slug);
  if (!rt) return { title: "Routine Not Found" };
  return buildPageMetadata({
    title: `${rt.name} | Step-by-Step Skincare Routine – HYPHEN`,
    description: `${rt.description} Tailored for ${rt.skinType} (${rt.timeOfDay}).`,
    canonicalPath: `/routines/${rt.slug}`,
  });
}

export default async function RoutinePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [routine, products, ingredients, concerns] = await Promise.all([
    getRoutineBySlug(slug),
    listActiveProducts(),
    listIngredients(),
    listConcerns(),
  ]);
  if (!routine) notFound();

  const stepProducts = routine.steps
    .map((s) => products.find((p) => p.slug === s.productSlug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const howToSchema = buildHowToSchema({
    name: routine.name,
    description: `${routine.description} Tailored for ${routine.skinType} (${routine.timeOfDay}).`,
    path: `/routines/${routine.slug}`,
    imageUrl: stepProducts[0]?.image.url || undefined,
    steps: routine.steps.map((s) => ({
      name: `Step ${s.stepNumber}: ${s.label}`,
      text: s.note,
    })),
  });

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            buildBreadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "Shop", path: "/shop" },
              { name: routine.name, path: `/routines/${routine.slug}` },
            ]),
            ...(howToSchema ? [howToSchema] : []),
          ]),
        }}
      />

      <section className="border-b border-[var(--color-border-subtle)] bg-gradient-to-br from-[#EDE9FE]/70 via-[#FFFDF8] to-[#ECFCCB]/60 py-12 lg:py-16">
        <div className="container-editorial">
          <nav aria-label="Breadcrumb" className="text-xs text-[var(--color-ink-muted)]">
            <Link href="/" className="hover:underline">Home</Link> /{" "}
            <Link href="/shop" className="hover:underline">Shop</Link> /{" "}
            <span className="font-medium text-[#121212]">{routine.name}</span>
          </nav>

          <span className="mt-4 inline-block rounded-full bg-[#121212] px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#d8f151]">
            {routine.timeOfDay} • {routine.skinType}
          </span>
          <h1 className="mt-4 font-display text-[var(--text-h1)] font-semibold text-[#121212]">
            {routine.name}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--color-ink-secondary)]">
            {routine.description}
          </p>
        </div>
      </section>

      <section className="container-editorial py-12">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {routine.steps.map((st, idx) => {
            const prod = stepProducts[idx];
            return (
              <div key={st.stepNumber} className="flex flex-col gap-4">
                <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-white p-5 shadow-[var(--shadow-soft)]">
                  <span className="inline-block rounded-full bg-[var(--color-accent-lime)] px-3 py-0.5 text-[11px] font-bold text-[#121212]">
                    Step {st.stepNumber} — {st.label}
                  </span>
                  <p className="mt-2 text-sm text-[#121212]">{st.note}</p>
                </div>
                {prod && <ProductCard product={prod} />}
              </div>
            );
          })}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-[var(--color-border-subtle)] pt-6">
          <Link
            href="/shop"
            className="inline-block rounded-full border border-[#121212] px-5 py-2.5 text-xs font-semibold text-[#121212] hover:bg-[#121212] hover:text-white"
          >
            Browse All Formulas
          </Link>
          {ingredients.slice(0, 3).map((i) => (
            <Link
              key={i.id}
              href={`/ingredients/${i.slug}`}
              className="rounded-full bg-[var(--color-bg-secondary)] px-4 py-2 text-xs font-semibold text-[#121212] hover:bg-[var(--color-accent-lime)]"
            >
              {i.name.split(" (")[0]} Guide →
            </Link>
          ))}
          {concerns.slice(0, 2).map((c) => (
            <Link
              key={c.id}
              href={`/concerns/${c.slug}`}
              className="rounded-full bg-[var(--color-bg-secondary)] px-4 py-2 text-xs font-semibold text-[#121212] hover:bg-[var(--color-accent-lime)]"
            >
              {c.name} →
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
