"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/products/ProductCard";
import type { Category, Ingredient, Product, SkinConcern } from "@/types/commerce";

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

  useEffect(() => {
    if (urlCategory) setSelectedCategory(urlCategory);
  }, [urlCategory]);
  const [selectedConcern, setSelectedConcern] = useState("");
  const [selectedIngredient, setSelectedIngredient] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc" | "rating">(
    "featured"
  );
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filtered = useMemo(() => {
    const list = initialProducts.filter((p) => {
      if (selectedCategory && !p.categoryIds.includes(selectedCategory)) return false;
      if (selectedConcern && !p.concernIds.includes(selectedConcern)) return false;
      if (selectedIngredient && !p.ingredientIds.includes(selectedIngredient)) return false;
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
  ]);

  const clearAll = () => {
    setSelectedCategory("");
    setSelectedConcern("");
    setSelectedIngredient("");
    setInStockOnly(false);
  };

  const hasFilters = Boolean(
    selectedCategory || selectedConcern || selectedIngredient || inStockOnly
  );

  const filterControls = (
    <div className="space-y-6">
      <div>
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
          Category
        </h3>
        <div className="mt-3 space-y-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("")}
            className={`block text-sm ${
              !selectedCategory ? "font-semibold text-[#121212] underline" : "text-[var(--color-ink-secondary)]"
            }`}
          >
            All Categories
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedCategory(c.id)}
              className={`block text-sm ${
                selectedCategory === c.id
                  ? "font-semibold text-[#121212] underline"
                  : "text-[var(--color-ink-secondary)] hover:text-[#121212]"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-[var(--color-border-subtle)] pt-5">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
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
              className={`block text-left text-sm ${
                selectedConcern === c.id
                  ? "font-semibold text-[#121212] underline"
                  : "text-[var(--color-ink-secondary)] hover:text-[#121212]"
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-[var(--color-border-subtle)] pt-5">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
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
              className={`block text-left text-sm ${
                selectedIngredient === i.id
                  ? "font-semibold text-[#121212] underline"
                  : "text-[var(--color-ink-secondary)] hover:text-[#121212]"
              }`}
            >
              {i.name}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-[var(--color-border-subtle)] pt-5">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-[#121212]">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="h-4 w-4 accent-[#121212]"
          />
          In stock only
        </label>
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={clearAll}
          className="text-xs font-semibold uppercase tracking-wider text-[#121212] underline"
        >
          Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <div className="container-editorial py-10 lg:py-14">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-border-subtle)] pb-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex items-center gap-2 border border-[#121212] px-4 py-2 text-xs font-medium uppercase tracking-wider lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" /> Filters
          </button>
          <p className="text-sm text-[var(--color-ink-secondary)]">
            Showing <span className="font-semibold text-[#121212]">{filtered.length}</span> formulas
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="sort-select" className="text-xs uppercase tracking-wider text-[var(--color-ink-muted)]">
            Sort:
          </label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="border border-[var(--color-border-strong)] bg-white px-3 py-2 text-xs font-medium text-[#121212] focus:outline-none"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">{filterControls}</aside>

        <div className="lg:col-span-9">
          {filtered.length === 0 ? (
            <div className="border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] p-12 text-center">
              <p className="font-display text-lg font-medium">No formulas match your filters</p>
              <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
                Try clearing one or more filters to view all clinical skincare products.
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-5 bg-[#121212] px-6 py-3 text-xs font-medium uppercase tracking-wider text-white"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[var(--z-drawer)] flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 h-full w-80 max-w-[85vw] overflow-y-auto bg-white p-6">
            <div className="mb-6 flex items-center justify-between border-b border-[var(--color-border-subtle)] pb-4">
              <span className="font-display text-sm font-semibold uppercase tracking-wider">
                Filter Formulas
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterControls}
          </div>
        </div>
      )}
    </div>
  );
}
