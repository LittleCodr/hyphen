"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { useGsapContext } from "@/hooks/useGsapContext";
import { MOTION_EASINGS, MOTION_TIMINGS } from "@/lib/motion/timings";
import type { Ingredient } from "@/types/commerce";

export function IngredientScrollStory({
  ingredients,
}: {
  ingredients: Ingredient[];
}) {
  const [activeId, setActiveId] = useState(ingredients[0]?.id ?? "");

  const scopeRef = useGsapContext(({ gsap }) => {
    gsap.from(".ingredient-card-anim", {
      y: 28,
      opacity: 0,
      duration: MOTION_TIMINGS.standard,
      stagger: 0.1,
      ease: MOTION_EASINGS.editorialReveal,
      clearProps: "transform,opacity",
      scrollTrigger: {
        trigger: scopeRef.current,
        start: "top 78%",
        once: true,
      },
    });
  }, []);

  const active = ingredients.find((i) => i.id === activeId) ?? ingredients[0];

  return (
    <section
      ref={scopeRef}
      className="border-y border-[var(--color-border-subtle)] bg-[var(--color-bg-warm)] py-16 lg:py-24"
    >
      <div className="container-editorial">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-slate-dark)]">
              Ingredient Transparency
            </p>
            <h2 className="mt-2 font-display text-[var(--text-h1)] font-medium text-[#121212]">
              Know Every Active Inside
            </h2>
          </div>
          <Link
            href="/ingredients/vitamin-c"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#121212] underline"
          >
            Explore Ingredient Glossary <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Interactive Selector List */}
          <div className="flex flex-col gap-2 lg:col-span-5">
            {ingredients.map((ing) => {
              const isSelected = ing.id === active?.id;
              return (
                <button
                  key={ing.id}
                  type="button"
                  onClick={() => setActiveId(ing.id)}
                  className={`ingredient-card-anim flex items-center justify-between border p-4 text-left transition-colors ${
                    isSelected
                      ? "border-[#121212] bg-[#121212] text-white"
                      : "border-[var(--color-border-subtle)] bg-white text-[#121212] hover:border-[#121212]/40"
                  }`}
                >
                  <div>
                    <p className="font-display text-sm font-medium">{ing.name}</p>
                    <p
                      className={`mt-0.5 text-xs ${
                        isSelected ? "text-white/75" : "text-[var(--color-ink-muted)]"
                      }`}
                    >
                      {ing.scientificName}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-semibold uppercase tracking-wider ${
                      isSelected ? "text-white" : "text-[var(--color-accent-slate-dark)]"
                    }`}
                  >
                    {ing.concentrationRange}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Detail Spotlight */}
          {active && (
            <div className="flex flex-col justify-between border border-[var(--color-border-subtle)] bg-white p-8 lg:col-span-7">
              <div>
                <div className="flex items-center gap-3">
                  <span
                    className="h-3.5 w-3.5 rounded-full"
                    style={{ backgroundColor: active.accentColor }}
                  />
                  <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
                    Active Concentration: {active.concentrationRange}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-2xl font-medium text-[#121212]">
                  {active.name}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-[var(--color-ink-secondary)]">
                  {active.summary}
                </p>

                <div className="mt-6 border-t border-[var(--color-border-subtle)] pt-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
                    Mechanism of Action
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#121212]">
                    {active.howItWorks}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  {active.idealFor.map((tag) => (
                    <span
                      key={tag}
                      className="bg-[var(--color-bg-secondary)] px-3 py-1 text-xs font-medium text-[#121212]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-8">
                <Link
                  href={`/ingredients/${active.slug}`}
                  className="inline-flex items-center gap-2 bg-[#121212] px-6 py-3 text-xs font-medium uppercase tracking-wider text-white hover:bg-[#2a2a2a]"
                >
                  Shop {active.name.split(" ")[0]} Formulas <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
