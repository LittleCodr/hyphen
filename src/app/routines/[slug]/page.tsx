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
      <section className="border-b border-[var(--color-border-subtle)] bg-gradient-to-br from-[#EDE9FE]/70 via-[#FFFDF8] to-[#ECFCCB]/60 py-12 lg:py-16">
        <div className="container-editorial">
          <span className="inline-block rounded-full bg-[#121212] px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#d8f151]">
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

        <div className="mt-10 border-t border-[var(--color-border-subtle)] pt-6">
          <Link
            href="/shop"
            className="inline-block rounded-full border border-[#121212] px-5 py-2.5 text-xs font-semibold text-[#121212] hover:bg-[#121212] hover:text-white"
          >
            Browse All Formulas
          </Link>
        </div>
      </section>
    </div>
  );
}
