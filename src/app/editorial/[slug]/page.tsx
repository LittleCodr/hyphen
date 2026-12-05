import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getArticleBySlug,
  listActiveProducts,
  listPublishedArticles,
} from "@/lib/firestore/repository";
import { ProductCard } from "@/components/products/ProductCard";
import { buildArticleJsonLd } from "@/lib/seo/jsonld";

export async function generateStaticParams() {
  const list = await listPublishedArticles();
  return list.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const art = await getArticleBySlug(slug);
  if (!art) return { title: "Article Not Found" };
  return {
    title: art.title,
    description: art.excerpt,
    alternates: { canonical: `/editorial/${art.slug}` },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [article, products] = await Promise.all([
    getArticleBySlug(slug),
    listActiveProducts(),
  ]);
  if (!article) notFound();

  const related = products.filter((p) =>
    article.relatedProductSlugs.includes(p.slug)
  );

  return (
    <article className="container-editorial py-12 lg:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(buildArticleJsonLd(article)),
        }}
      />

      <div className="mx-auto max-w-3xl">
        <Link
          href="/editorial"
          className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent-slate-dark)] hover:underline"
        >
          ← Back to Skin School
        </Link>
        <h1 className="mt-4 font-display text-[var(--text-h1)] font-medium text-[#121212]">
          {article.title}
        </h1>
        <p className="mt-3 text-xs uppercase tracking-wider text-[var(--color-ink-muted)]">
          {article.author} • {article.readTimeMinutes} min read •{" "}
          {new Date(article.publishedAt).toLocaleDateString("en-IN")}
        </p>

        <div className="mt-8 space-y-5 text-base leading-relaxed text-[var(--color-ink-secondary)]">
          {article.content.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16 border-t border-[var(--color-border-subtle)] pt-12">
          <h2 className="font-display text-2xl font-medium">Featured in This Guide</h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
