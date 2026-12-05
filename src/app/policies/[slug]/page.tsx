import type { Metadata } from "next";
import { notFound } from "next/navigation";

const POLICIES: Record<string, { title: string; body: string[] }> = {
  "privacy-policy": {
    title: "Privacy Policy",
    body: [
      "We collect only the information required to process your orders, maintain your account, and improve your shopping experience.",
      "Payment credentials and card details are never stored on our servers or in Firestore; all transactions are processed by our PCI-DSS compliant payment gateway.",
      "You may request account deletion or data export at any time via your Account page or by emailing support@shophyphen.in.",
    ],
  },
  "shipping-policy": {
    title: "Shipping & Returns Policy",
    body: [
      "Orders above ₹499 qualify for complimentary standard shipping across India. Orders below ₹499 carry a flat ₹49 shipping fee.",
      "Orders are typically dispatched within 24–48 business hours. Tracking links are updated directly on your Order Status page.",
      "Damaged, defective, or incorrect items are eligible for replacement or full refund within 7 days of delivery upon verification.",
    ],
  },
  terms: {
    title: "Terms of Service",
    body: [
      "All prices are listed in Indian Rupees (INR) and are inclusive of applicable GST.",
      "Product availability, promotions, and coupon eligibility are validated server-side at checkout.",
    ],
  },
};

export async function generateStaticParams() {
  return Object.keys(POLICIES).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pol = POLICIES[slug];
  if (!pol) return { title: "Policy Not Found" };
  return { title: pol.title, alternates: { canonical: `/policies/${slug}` } };
}

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const policy = POLICIES[slug];
  if (!policy) notFound();

  return (
    <div className="container-editorial py-14 lg:py-20">
      <div className="mx-auto max-w-3xl">
        <h1 className="font-display text-[var(--text-h1)] font-medium text-[#121212]">
          {policy.title}
        </h1>
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
          {policy.body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
