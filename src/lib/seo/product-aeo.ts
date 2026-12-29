import { formatINR } from "@/lib/pricing/calculator";
import type { Product, ProductFAQ } from "@/types/commerce";

const SKIN_TYPE_LABELS: Record<string, string> = {
  "skin-all": "all skin types",
  "skin-oily": "oily skin",
  "skin-dry": "dry skin",
  "skin-combo": "combination skin",
  "skin-acne": "acne-prone skin",
  "skin-sensitive": "sensitive skin",
  "skin-normal": "normal skin",
};

export function resolveProductFaqs(product: Product): ProductFAQ[] {
  if (product.faqs && product.faqs.length > 0) {
    return product.faqs;
  }

  const faqs: ProductFAQ[] = [];
  const primary = product.variants[0];

  // 1. Price, pack size & shipping FAQ
  if (primary) {
    const variantPrices = product.variants
      .map((v) => `${v.size} at ${formatINR(v.pricePaise)}`)
      .join(", ");
    const mrpNote =
      primary.compareAtPricePaise && primary.compareAtPricePaise > primary.pricePaise
        ? ` (MRP ${formatINR(primary.compareAtPricePaise)})`
        : "";
    faqs.push({
      question: `What is the price of ${product.name} in India?`,
      answer: `${product.name} is available at ${variantPrices}${mrpNote} on shophyphen.in with FREE pan-India shipping on all orders and no minimum cart value required.`,
    });
  }

  // 2. Actives, benefits & skin-type suitability FAQ
  const activeNames = product.keyActives
    .map((a) => (a.percentage ? `${a.percentage} ${a.name}` : a.name))
    .slice(0, 4);
  const skinLabels = product.skinTypeIds
    .map((id) => SKIN_TYPE_LABELS[id])
    .filter((v): v is string => Boolean(v));
  const benefitsText = product.benefits.slice(0, 3).join("; ");

  if (activeNames.length > 0 || benefitsText || skinLabels.length > 0) {
    const parts: string[] = [];
    if (activeNames.length > 0) {
      parts.push(`Key actives include ${activeNames.join(", ")}.`);
    }
    if (skinLabels.length > 0) {
      parts.push(`Suitable for ${skinLabels.join(", ")}.`);
    }
    if (benefitsText) {
      parts.push(`Designed to ${benefitsText.charAt(0).toLowerCase()}${benefitsText.slice(1)}.`);
    }
    faqs.push({
      question: `What are the key ingredients and skin type suitability of ${product.name}?`,
      answer: parts.join(" "),
    });
  }

  // 3. Usage instructions FAQ
  if (product.usageInstructions.length > 0) {
    faqs.push({
      question: `How should I use ${product.name} in my daily skincare routine?`,
      answer: product.usageInstructions
        .map((step, i) => `Step ${i + 1}: ${step.replace(/\.$/, "")}`)
        .join(". ") + ".",
    });
  }

  // 4. Verified rating / formulation & safety FAQ
  const trustParts: string[] = [
    "HYPHEN formulas are 100% vegan, PETA-certified cruelty-free, and dermatologically tested for Indian weather.",
  ];
  if (product.reviewCount > 0 && product.ratingAverage > 0) {
    trustParts.push(
      `This formula holds an average rating of ${product.ratingAverage.toFixed(1)} out of 5 based on ${product.reviewCount} verified customer reviews.`
    );
  }
  if (product.warnings.length > 0) {
    trustParts.push(product.warnings[0]!);
  }
  faqs.push({
    question: `Is ${product.name} dermatologically tested, vegan, and safe for daily use?`,
    answer: trustParts.join(" "),
  });

  return faqs.slice(0, 4);
}
