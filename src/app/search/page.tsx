import { Suspense } from "react";
import type { Metadata } from "next";
import { listActiveProducts } from "@/lib/firestore/repository";
import { SearchResultsClient } from "@/components/search/SearchResultsClient";

export const metadata: Metadata = {
  title: "Search Formulas",
  robots: { index: false, follow: true },
};

export default async function SearchPage() {
  const allProducts = await listActiveProducts();

  return (
    <Suspense fallback={<div className="container-editorial py-12 text-sm">Searching...</div>}>
      <SearchResultsClient products={allProducts} />
    </Suspense>
  );
}
