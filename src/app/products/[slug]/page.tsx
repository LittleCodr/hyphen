import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getProductBySlug,
  listActiveProducts,
  listApprovedReviewsForProduct,
} from "@/lib/firestore/repository";
import { ProductDetailClient } from "@/components/products/ProductDetailClient";
import { buildBreadcrumbJsonLd, buildProductJsonLd } from "@/lib/seo/jsonld";

export async function generateStaticParams() {
  const products = await listActiveProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product Not Found" };
  return {
    title: product.seo.title,
    description: product.seo.description,
    alternates: { canonical: product.seo.canonicalPath },
    robots: product.seo.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      title: product.seo.title,
      description: product.seo.description,
      ...(product.image.url ? { images: [product.image.url] } : {}),
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const [reviews, allProducts] = await Promise.all([
    listApprovedReviewsForProduct(product.id),
    listActiveProducts(),
  ]);

  const related = allProducts
    .filter((p) => p.id !== product.id)
    .slice(0, 4);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            buildProductJsonLd(product),
            buildBreadcrumbJsonLd([
              { name: "Home", path: "/" },
              { name: "Shop", path: "/shop" },
              { name: product.name, path: `/products/${product.slug}` },
            ]),
          ]),
        }}
      />
      <ProductDetailClient
        product={product}
        initialReviews={reviews}
        relatedProducts={related}
      />
    </>
  );
}
