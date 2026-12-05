import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getRoutineBySlug,
  listActiveProducts,
  listRoutines,
} from "@/lib/firestore/repository";
import { ProductCard } from "@/components/products/ProductCard";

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
  return {
    title: rt.name,
    description: rt.description,
    alternates: { canonical: `/routines/${rt.slug}` },
  };
}

export default async function RoutinePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [routine, products] = await Promise.all([
    getRoutineBySlug(slug),
    listActiveProducts(),
  ]);
  if (!routine) notFound();

  const stepProducts = routine.steps
    .map((s) => products.find((p) => p.slug === s.productSlug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div>
      <section className="border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] py-12 lg:py-16">
        <div className="container-editorial">
          <span className="inline-block bg-[#121212] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
            {routine.timeOfDay} • {routine.skinType}
          </span>
          <h1 className="mt-4 font-display text-[var(--text-h1)] font-medium text-[#121212]">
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
                <div className="border border-[var(--color-border-subtle)] bg-[var(--color-bg-clinical)] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent-slate-dark)]">
                    Step {st.stepNumber} — {st.label}
                  </p>
                  <p className="mt-1 text-sm text-[#121212]">{st.note}</p>
                </div>
                {prod && <ProductCard product={prod} />}
              </div>
            );
          })}
        </div>

        <div className="mt-10 border-t border-[var(--color-border-subtle)] pt-6">
          <Link
            href="/shop"
            className="text-xs font-semibold uppercase tracking-wider text-[#121212] underline"
          >
            Browse all formulas
          </Link>
        </div>
      </section>
    </div>
  );
}
