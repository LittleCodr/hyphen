import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getArticleBySlug,
  listActiveProducts,
  listPublishedArticles,
} from "@/lib/firestore/repository";
import { ProductCard } from "@/components/products/ProductCard";
import {
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildFaqSchema,
} from "@/lib/seo/jsonld";
import { buildArticleMetadata } from "@/lib/seo/metadata";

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
  return buildArticleMetadata(art);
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
  const faqSchema = article.faqs ? buildFaqSchema(article.faqs) : null;

  return (
    <article className="container-editorial py-12 lg:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            buildArticleSchema(article),
            buildBreadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "Skin School", path: "/editorial" },
              { name: article.title, path: `/editorial/${article.slug}` },
            ]),
            ...(faqSchema ? [faqSchema] : []),
          ]),
        }}
      />

      <div className="mx-auto max-w-3xl">
        <nav aria-label="Breadcrumb" className="text-xs text-[var(--color-ink-muted)]">
          <Link href="/" className="hover:underline">Home</Link> /{" "}
          <Link href="/editorial" className="hover:underline">Skin School</Link> /{" "}
          <span className="font-medium text-[#121212]">{article.category}</span>
        </nav>

        <h1 className="mt-4 font-display text-[var(--text-h1)] font-medium text-[#121212]">
          {article.title}
        </h1>
        <p className="mt-3 text-xs uppercase tracking-wider text-[var(--color-ink-muted)]">
          {article.author} • {article.readTimeMinutes} min read • Published{" "}
          {new Date(article.publishedAt).toLocaleDateString("en-IN")}
          {article.lastReviewedAt
            ? ` • Last reviewed ${new Date(article.lastReviewedAt).toLocaleDateString("en-IN")}`
            : ""}
        </p>

        {article.directAnswer && (
          <div className="mt-6 rounded-2xl border border-[#121212]/15 bg-[var(--color-bg-clinical)] p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--color-accent-cobalt)]">
              Direct Answer
            </p>
            <p className="mt-1.5 text-sm font-medium leading-relaxed text-[#121212]">
              {article.directAnswer}
            </p>
          </div>
        )}

        <div className="mt-8 space-y-5 text-base leading-relaxed text-[var(--color-ink-secondary)]">
          {article.content.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        {article.faqs && article.faqs.length > 0 && (
          <section className="mt-10 rounded-3xl border border-[var(--color-border-subtle)] bg-white p-6">
            <h2 className="font-display text-lg font-semibold text-[#121212]">
              Frequently Asked Questions
            </h2>
            <div className="mt-4 space-y-4">
              {article.faqs.map((faq, idx) => (
                <div key={idx}>
                  <h3 className="text-sm font-semibold text-[#121212]">{faq.question}</h3>
                  <p className="mt-1 text-sm text-[var(--color-ink-secondary)]">{faq.answer}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {article.sources && article.sources.length > 0 && (
          <section className="mt-8 rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] p-5 text-xs">
            <p className="font-semibold uppercase tracking-wider text-[#121212]">
              References &amp; Evidence Sources
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-[var(--color-ink-secondary)]">
              {article.sources.map((src) => (
                <li key={src.url}>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noreferrer"
                    className="underline hover:text-[#121212]"
                  >
                    {src.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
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
