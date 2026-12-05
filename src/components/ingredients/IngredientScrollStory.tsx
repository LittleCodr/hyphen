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
      y: 22,
      opacity: 0,
      duration: MOTION_TIMINGS.standard,
      stagger: 0.08,
      ease: MOTION_EASINGS.editorialReveal,
      clearProps: "transform,opacity",
      scrollTrigger: {
        trigger: scopeRef.current,
        start: "top 80%",
        once: true,
      },
    });
  }, []);

  const active = ingredients.find((i) => i.id === activeId) ?? ingredients[0];

  return (
    <section
      ref={scopeRef}
      className="border-y border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] py-16 lg:py-22"
    >
      <div className="container-editorial">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-cobalt)]">
              Ingredient Transparency
            </p>
            <h2 className="mt-2 font-display text-[var(--text-h1)] font-semibold text-[#121212]">
              Know Every Active Inside
            </h2>
          </div>
          <Link
            href="/ingredients/vitamin-c"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#121212] bg-white px-5 py-2 text-xs font-semibold text-[#121212] hover:bg-[#121212] hover:text-white"
          >
            Ingredient Glossary <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Interactive Selector List */}
          <div className="flex flex-col gap-2.5 lg:col-span-5">
            {ingredients.map((ing) => {
              const isSelected = ing.id === active?.id;
              return (
                <button
                  key={ing.id}
                  type="button"
                  onClick={() => setActiveId(ing.id)}
                  className={`ingredient-card-anim flex items-center justify-between rounded-2xl border p-4 text-left transition-all ${
                    isSelected
                      ? "border-[#121212] bg-[#121212] text-white shadow-[var(--shadow-soft)]"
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
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                      isSelected
                        ? "bg-[var(--color-accent-lime)] text-[#121212]"
                        : "bg-[var(--color-bg-secondary)] text-[#121212]"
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
            <div className="flex flex-col justify-between rounded-3xl border border-[var(--color-border-subtle)] bg-white p-8 shadow-[var(--shadow-soft)] lg:col-span-7">
              <div>
                <div className="flex items-center gap-3">
                  <span
                    className="h-4 w-4 rounded-full border border-black/15"
                    style={{ backgroundColor: active.accentColor }}
                  />
                  <span className="rounded-full bg-[var(--color-bg-clinical)] px-3 py-1 text-xs font-semibold text-[var(--color-accent-cobalt)]">
                    Active Concentration: {active.concentrationRange}
                  </span>
                </div>

                <h3 className="mt-5 font-display text-2xl font-semibold text-[#121212]">
                  {active.name}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-[var(--color-ink-secondary)]">
                  {active.summary}
                </p>

                <div className="mt-6 rounded-2xl bg-[var(--color-bg-well)] p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
                    How It Works
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#121212]">
                    {active.howItWorks}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                  {active.idealFor.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-[var(--color-bg-pink)] px-3.5 py-1 text-xs font-medium text-[#121212]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-8">
                <Link
                  href={`/ingredients/${active.slug}`}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--color-accent-lime)] px-6 py-3 text-xs font-semibold text-[#121212] hover:bg-[var(--color-accent-lime-hover)]"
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
