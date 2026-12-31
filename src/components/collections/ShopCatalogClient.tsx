"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import { QuickViewPanel } from "@/components/products/QuickViewPanel";
import { ToggleSquash } from "@/components/interactions/ToggleSquash";
import { HoldToConfirm } from "@/components/interactions/HoldToConfirm";
import { SearchExpand } from "@/components/interactions/SearchExpand";
import type { Category, Ingredient, Product, SkinConcern } from "@/types/commerce";

const PAGE_SIZE = 12;

export function ShopCatalogClient({
  initialProducts,
  categories,
  concerns,
  ingredients,
  initialCategory = "",
}: {
  initialProducts: Product[];
  categories: Category[];
  concerns: SkinConcern[];
  ingredients: Ingredient[];
  initialCategory?: string;
}) {
  const searchParams = useSearchParams();
  const urlCategory = searchParams.get("category") ?? initialCategory;

  const [selectedCategory, setSelectedCategory] = useState(urlCategory);
  const [selectedConcern, setSelectedConcern] = useState("");
  const [selectedIngredient, setSelectedIngredient] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [nameQuery, setNameQuery] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc" | "rating">(
    "featured"
  );
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [quickView, setQuickView] = useState<{
    product: Product;
    rect: DOMRect;
  } | null>(null);

  useEffect(() => {
    if (urlCategory) setSelectedCategory(urlCategory);
  }, [urlCategory]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [selectedCategory, selectedConcern, selectedIngredient, inStockOnly, sortBy, nameQuery]);

  const filtered = useMemo(() => {
    const list = initialProducts.filter((p) => {
      if (selectedCategory && !p.categoryIds.includes(selectedCategory)) return false;
      if (selectedConcern && !p.concernIds.includes(selectedConcern)) return false;
      if (selectedIngredient && !p.ingredientIds.includes(selectedIngredient)) return false;
      if (
        nameQuery &&
        !`${p.name} ${p.subtitle ?? ""} ${p.productType ?? ""}`
          .toLowerCase()
          .includes(nameQuery.toLowerCase())
      ) {
        return false;
      }
      if (
        inStockOnly &&
        !p.variants.some((v) => v.isAvailable && v.stockOnHand - v.stockReserved > 0)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort(
        (a, b) => (a.variants[0]?.pricePaise ?? 0) - (b.variants[0]?.pricePaise ?? 0)
      );
    }
    if (sortBy === "price-desc") {
      return [...list].sort(
        (a, b) => (b.variants[0]?.pricePaise ?? 0) - (a.variants[0]?.pricePaise ?? 0)
      );
    }
    if (sortBy === "rating") {
      return [...list].sort((a, b) => b.ratingAverage - a.ratingAverage);
    }
    return list;
  }, [
    initialProducts,
    selectedCategory,
    selectedConcern,
    selectedIngredient,
    inStockOnly,
    sortBy,
    nameQuery,
  ]);

  const clearAll = () => {
    setNameQuery("");
    setSelectedCategory("");
    setSelectedConcern("");
    setSelectedIngredient("");
    setInStockOnly(false);
  };

  const hasFilters = Boolean(
    selectedCategory || selectedConcern || selectedIngredient || inStockOnly
  );
  const visibleProducts = filtered.slice(0, visibleCount);

  const filterControls = (
    <div className="space-y-6 rounded-2xl border border-[var(--color-border-subtle)] bg-white p-5 shadow-[var(--shadow-soft)]">
      <div>
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-cobalt)]">
          Category
        </h3>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory("")}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              !selectedCategory
                ? "bg-[#121212] text-white"
                : "bg-[var(--color-bg-secondary)] text-[#121212] hover:bg-black/10"
            }`}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedCategory(c.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedCategory === c.id
                  ? "bg-[#121212] text-white"
                  : "bg-[var(--color-bg-secondary)] text-[#121212] hover:bg-black/10"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-[var(--color-border-subtle)] pt-5">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-cobalt)]">
          Skin Concern
        </h3>
        <div className="mt-3 space-y-2">
          {concerns.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() =>
                setSelectedConcern((prev) => (prev === c.id ? "" : c.id))
              }
              className={`block w-full rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors ${
                selectedConcern === c.id
                  ? "bg-[var(--color-accent-lime)] text-[#121212]"
                  : "text-[var(--color-ink-secondary)] hover:bg-[var(--color-bg-secondary)]"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-[var(--color-border-subtle)] pt-5">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-cobalt)]">
          Key Ingredient
        </h3>
        <div className="mt-3 space-y-2">
          {ingredients.map((i) => (
            <button
              key={i.id}
              type="button"
              onClick={() =>
                setSelectedIngredient((prev) => (prev === i.id ? "" : i.id))
              }
              className={`block w-full rounded-xl px-3 py-2 text-left text-xs font-medium transition-colors ${
                selectedIngredient === i.id
                  ? "bg-[var(--color-bg-lavender)] text-[#121212]"
                  : "text-[var(--color-ink-secondary)] hover:bg-[var(--color-bg-secondary)]"
              }`}
            >
              {i.name}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-[var(--color-border-subtle)] pt-5">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-[var(--color-ink-primary)]">
            In stock only
          </span>
          <ToggleSquash
            checked={inStockOnly}
            onChange={setInStockOnly}
            label="Show in-stock products only"
          />
        </div>
      </div>

      {hasFilters && (
        <HoldToConfirm
          onConfirm={clearAll}
          confirmLabel="Hold to clear all filters"
          className="w-full"
        >
          Hold to clear filters
        </HoldToConfirm>
      )}
    </div>
  );

  return (
    <div className="container-editorial py-10 lg:py-14">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--color-border-subtle)] bg-white px-5 py-3.5 shadow-xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-[#121212] px-4 py-2 text-xs font-semibold lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" /> Filters
          </button>
          <p className="text-sm text-[var(--color-ink-secondary)]">
            Showing{" "}
            <span className="font-semibold text-[#121212]">
              {visibleProducts.length}
            </span>{" "}
            of <span className="font-semibold text-[#121212]">{filtered.length}</span> formulas
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* The icon unrolls into the field, then the sort control slides aside */}
          <SearchExpand
            onSubmit={setNameQuery}
            placeholder="Filter these formulas"
          />
          <label
            htmlFor="sort-select"
            className="text-xs font-medium text-[var(--color-ink-muted)]"
          >
            Sort:
          </label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded-full border border-[var(--color-border-strong)] bg-[var(--color-bg-well)] px-4 py-2 text-xs font-semibold text-[#121212] focus:outline-none"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">{filterControls}</aside>

        <div className="lg:col-span-9">
          {filtered.length === 0 ? (
            <div className="rounded-3xl border border-[var(--color-border-subtle)] bg-white p-12 text-center shadow-[var(--shadow-soft)]">
              <p className="font-display text-lg font-semibold">
                No formulas match your filters
              </p>
              <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
                Try clearing one or more filters to view all clinical skincare products.
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-6 rounded-full bg-[var(--color-accent-lime)] px-6 py-3 text-xs font-semibold text-[#121212]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {visibleProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onQuickView={(p, rect) => setQuickView({ product: p, rect })}
                  />
                ))}
              </div>

              {visibleCount < filtered.length && (
                <div className="mt-10 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                    className="rounded-full bg-[#121212] px-8 py-3.5 text-xs font-semibold tracking-wide text-white transition-colors hover:bg-[var(--color-accent-cobalt)]"
                  >
                    Load More ({filtered.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[var(--z-drawer)] flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 h-full w-80 max-w-[85vw] overflow-y-auto bg-[#FFFDF8] p-5">
            <div className="mb-4 flex items-center justify-between pb-3">
              <span className="font-display text-sm font-semibold">
                Filter Formulas
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="rounded-full p-2 hover:bg-[var(--color-bg-secondary)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterControls}
          </div>
        </div>
      )}

      <QuickViewPanel
        product={quickView?.product ?? null}
        originRect={quickView?.rect ?? null}
        onClose={() => setQuickView(null)}
      />
    </div>
  );
}
