import { VERIFIED_PRODUCTS } from "@/data/verified-catalogue.generated";
import { VERIFIED_PRODUCT_RATINGS } from "@/data/verified-ratings.generated";
import { VERIFIED_SEED_REVIEWS } from "@/data/verified-reviews.generated";
import type {
  Category,
  Collection,
  Coupon,
  EditorialArticle,
  Ingredient,
  Product,
  Review,
  Routine,
  SkinConcern,
} from "@/types/commerce";

export const SEED_PRODUCTS: Product[] = VERIFIED_PRODUCTS.map((p) => {
  const stats = VERIFIED_PRODUCT_RATINGS[p.id];
  if (!stats) return p;
  return {
    ...p,
    ratingAverage: stats.ratingAverage,
    reviewCount: stats.reviewCount,
  };
});

export const SEED_CATEGORIES: Category[] = [
  {
    id: "cat-serums",
    name: "Face Serums",
    slug: "face-serum",
    description: "Targeted clinical actives including Vitamin C, Peptides, Retinal, and Tranexamic Acid.",
    imageUrl: "/assets/categories/serums/main.jpg",
  },
  {
    id: "cat-sunscreens",
    name: "Sunscreens",
    slug: "sunscreen",
    description: "SPF 50 to SPF 70+ PA++++ photoprotection across matte, fluid cooling, and mineral formats.",
    imageUrl: "/assets/categories/sunscreens/main.jpg",
  },
  {
    id: "cat-moisturizers",
    name: "Moisturizers",
    slug: "face-moisturizer",
    description: "Ceramide-peptide barrier repair, oil-free cica exosomes, and SOS panthenol recovery creams.",
    imageUrl: "/assets/categories/moisturizers/main.webp",
  },
  {
    id: "cat-cleansers",
    name: "Cleansers",
    slug: "face-cleanser",
    description: "Fermented rice water, 2% salicylic acid, and AHA/BHA daily cleansers.",
    imageUrl: "/assets/categories/cleansers/main.jpg",
  },
  {
    id: "cat-lip-balms",
    name: "Lip Care",
    slug: "lip-balm",
    description: "Vitamin-infused peptide lip balms with 1% Vitamin E and 2% Squalane.",
    imageUrl: "/assets/categories/lip-care/main.jpg",
  },
  {
    id: "cat-masks-toners",
    name: "Masks, Toners & Mists",
    slug: "face-mask",
    description: "Hydra Biome ampoule mist, Ice Dunk cooling mask, Triple Clay mask, and Milky Toner Essence.",
    imageUrl: "/assets/categories/masks-toners/main.png",
  },
  {
    id: "cat-body-care",
    name: "Body Care",
    slug: "body-care",
    description: "Bright Barrier Body Lotion and Soak It Up Milky Body Wash.",
    imageUrl: "/assets/categories/body-care/main.jpg",
  },
  {
    id: "cat-combos",
    name: "Routines & Combos",
    slug: "combos",
    description: "AM/PM Glow Essentials, Hydration Duo, and Juicy Lips Trio kits.",
    imageUrl: "/assets/products/day-care-routine-1/main.jpg",
  },
  {
    id: "cat-accessories",
    name: "Merch & Accessories",
    slug: "accessories",
    description: "Travel pouches and brand accessories.",
    imageUrl: "/assets/products/pink-stanley/main.webp",
  },
];

export const SEED_COLLECTIONS: Collection[] = [
  {
    id: "col-bestsellers",
    name: "Bestsellers",
    slug: "bestsellers",
    description: "Top-moving HYPHEN daily essentials from the verified catalogue.",
    heroSubtitle: "Formulations tested for everyday performance.",
    imageUrl: "",
    status: "active",
    featured: true,
  },
  {
    id: "col-new-launch",
    name: "New Launches",
    slug: "new-launch",
    description: "Latest releases including Hydra Biome Mist, SOS Recovery Cream, and Filter Shield SPF 50.",
    heroSubtitle: "New additions to the HYPHEN catalogue.",
    imageUrl: "",
    status: "active",
    featured: true,
  },
  {
    id: "col-glow-range",
    name: "Glow & Pigmentation",
    slug: "glow-range",
    description: "Vitamin C, Tranexamic Acid, Kojic Acid, and Fermented Rice Water formulations.",
    heroSubtitle: "Even tone and luminosity care.",
    imageUrl: "",
    status: "active",
    featured: true,
  },
  {
    id: "col-hydrating-range",
    name: "Hydration Essentials",
    slug: "hydrating-range",
    description: "Ceramides, Panthenol, Madecassoside, and Cica Exosomes for barrier comfort.",
    heroSubtitle: "Restore hydration and skin barrier resilience.",
    imageUrl: "",
    status: "active",
    featured: true,
  },
];

export const SEED_INGREDIENTS: Ingredient[] = [
  {
    id: "ing-vitc",
    name: "Vitamin C (3-O Ethyl Ascorbic & Kakadu Plum)",
    slug: "vitamin-c",
    scientificName: "3-O-Ethyl Ascorbic Acid",
    summary: "Featured across 10% Vitamin C Serum, Brightening Moisturizer, and Fermented Rice Water Cleanser.",
    howItWorks: "Stabilized Vitamin C paired with Vitamin E and Ferulic Acid targets dullness and oxidative UV stress.",
    idealFor: ["Dullness", "Dark Spots", "Uneven Tone"],
    concentrationRange: "1% – 20%",
    accentColor: "#E7A95A",
    layeringGuidance: "Apply 2–3 drops of 10% Vitamin C Serum in the morning after cleansing, before moisturizer and broad-spectrum SPF 50+ or SPF 70+ sunscreen.",
    cautions: "Patch test first if your skin barrier is sensitized; avoid stacking multiple high-strength exfoliating acids in the same routine.",
    lastReviewedAt: "2026-12-05T00:00:00.000Z",
    sources: [
      { label: "Lin et al., Ferulic acid stabilizes vitamins C & E (J Am Acad Dermatol)", url: "https://pubmed.ncbi.nlm.nih.gov/16185284/" },
    ],
    faqs: [
      { question: "Can Vitamin C be used every morning?", answer: "Yes, stabilized 3-O-Ethyl Ascorbic Acid formulas can be applied daily in the AM followed by sunscreen." },
      { question: "Why pair Vitamin C with Vitamin E and Ferulic Acid?", answer: "Combining Vitamins C and E with Ferulic Acid helps improve formula stability and antioxidant photoprotection support." },
    ],
  },
  {
    id: "ing-ceramides",
    name: "Ceramide-Peptide Complex",
    slug: "ceramides",
    scientificName: "Ceramide Complex + Peptides",
    summary: "Core lipid matrix inside Barrier Repair Moisturizer (2%), Rich Pillow Cream (7%), and Milky Toner Essence.",
    howItWorks: "Replenishes barrier lipids and helps minimize transepidermal moisture loss.",
    idealFor: ["Dry Skin", "Barrier Support", "Post-Actives Care"],
    concentrationRange: "2% – 7%",
    accentColor: "#8FA89B",
    layeringGuidance: "Use twice daily AM & PM after water-based serums or retinal to cushion moisture and support barrier comfort.",
    cautions: "For external cosmetic use only; choose lighter gel or lotion textures if you prefer less richness in humid daytime climates.",
    lastReviewedAt: "2026-12-05T00:00:00.000Z",
    sources: [
      { label: "DermNet NZ — Ceramides & Emollients in Barrier Support", url: "https://dermnetnz.org/topics/emollients-and-moisturisers" },
    ],
    faqs: [
      { question: "Can ceramides be layered with retinal or Vitamin C?", answer: "Yes, ceramide moisturizers buffer dryness and pair well after Vitamin C in the AM or retinal in the PM." },
    ],
  },
  {
    id: "ing-tranexamic",
    name: "Tranexamic & Kojic Acid",
    slug: "tranexamic-acid",
    scientificName: "Tranexamic Acid + Kojic Acid",
    summary: "Featured in Dual Phase De-pigmentation Serum (4% TXA) and Advanced Glow Serum (3% TXA + 2% Kojic).",
    howItWorks: "Targets stubborn hyperpigmentation and post-blemish marks.",
    idealFor: ["Dark Spots", "Post-Acne Marks", "Pigmentation"],
    concentrationRange: "3% – 4%",
    accentColor: "#C68B6B",
    layeringGuidance: "Apply gently onto cleansed skin once or twice daily; always follow with broad-spectrum sunscreen during the day.",
    cautions: "Consistent daily sunscreen is essential when using brightening or de-pigmentation actives; perform a patch test before first use.",
    lastReviewedAt: "2026-12-05T00:00:00.000Z",
    sources: [
      { label: "Topical Tranexamic Acid clinical literature index (PubMed)", url: "https://pubmed.ncbi.nlm.nih.gov/30854695/" },
    ],
    faqs: [
      { question: "What is the difference between 4% Dual Phase and 3% TXA + 2% Kojic Acid?", answer: "Dual Phase De-pigmentation Serum pairs 4% Tranexamic Acid in a two-phase essence-serum emulsion, while Advanced Glow Serum pairs 3% Tranexamic Acid with 2% Kojic Acid." },
    ],
  },
  {
    id: "ing-retinal",
    name: "Retinaldehyde (0.05% & 0.1%)",
    slug: "retinal",
    scientificName: "Retinal (Retinaldehyde)",
    summary: "Available in beginner-friendly 0.05% and 0.1% Retinal Reset Serum Pro.",
    howItWorks: "Supports overnight cellular renewal and smoother surface texture.",
    idealFor: ["Fine Lines", "Texture", "Night Renewal"],
    concentrationRange: "0.05% – 0.1%",
    accentColor: "#5A6B75",
    layeringGuidance: "Use only in your PM routine 2–3 nights per week initially, applying a pea-sized amount over dry skin followed by ceramide moisturizer.",
    cautions: "Always apply broad-spectrum sunscreen the following morning. Not recommended during pregnancy or alongside strong exfoliating acids on the same night.",
    lastReviewedAt: "2026-12-05T00:00:00.000Z",
    sources: [
      { label: "DermNet NZ — Topical Retinoids Overview", url: "https://dermnetnz.org/topics/topical-retinoids" },
    ],
    faqs: [
      { question: "Should beginners start with 0.05% or 0.1% Retinal?", answer: "First-time retinoid users should start with 0.05% Retinal Reset Serum 2–3 evenings a week before stepping up to 0.1% Retinal Reset Serum Pro." },
    ],
  },
  {
    id: "ing-rice",
    name: "Fermented Rice Water",
    slug: "fermented-rice-water",
    scientificName: "Oryza Sativa / Rice Ferment Filtrate",
    summary: "Key active in Hydra Biome Mist, 10% Fermented Rice Cleanser, 44% Serum Pads, and Milky Toner.",
    howItWorks: "Hydrates and brightens while supporting skin surface comfort.",
    idealFor: ["Dehydration", "Dullness", "Daily Gentle Care"],
    concentrationRange: "5% – 44%",
    accentColor: "#C5B9A5",
    layeringGuidance: "Use as your gentle first cleanse, post-cleanse mist, or milky hydrating toner layer AM & PM before serums.",
    cautions: "Contains fermented natural extracts; store away from direct sunlight and patch test on very reactive skin.",
    lastReviewedAt: "2026-12-05T00:00:00.000Z",
    sources: [
      { label: "Cosmetic Ingredient Review — Oryza Sativa Derived Ingredients", url: "https://www.cir-safety.org/" },
    ],
    faqs: [
      { question: "Is fermented rice water suitable for daily use?", answer: "Yes, fermented rice water formulations are gentle enough for daily morning and evening hydration." },
    ],
  },
];

export const SEED_CONCERNS: SkinConcern[] = [
  {
    id: "con-dark-spots",
    name: "Dark Spots & Pigmentation",
    slug: "dark-spots-pigmentation",
    headline: "Targeted brightening with Vitamin C, Tranexamic Acid, and Kojic Acid.",
    description: "Cosmetic skincare formulas designed to visibly even skin tone, address post-blemish marks, and support daily UV defense.",
    recommendedSteps: ["Rice Water Cleanser", "10% Vitamin C Serum", "4% TXA Dual Phase Serum", "SPF 50+ Sunscreen"],
    audience: "Adults looking for cosmetic brightening and post-blemish mark care alongside strict daytime UV protection.",
    cautions: "Cosmetic skincare helps improve the appearance of uneven tone over time and does not replace a dermatologist consultation for persistent melasma or medical pigment disorders.",
    lastReviewedAt: "2026-12-05T00:00:00.000Z",
    sources: [
      { label: "AAD — Sunscreen & Daily Photoprotection Habits", url: "https://www.aad.org/public/everyday-care/sun-protection" },
    ],
    faqs: [
      { question: "Why is daily sunscreen essential for dark spots?", answer: "UV and visible light trigger melanin production; without broad-spectrum SPF 50+ every morning, brightening serums cannot maintain even-tone progress." },
    ],
  },
  {
    id: "con-dry-skin",
    name: "Dry to Very Dry Skin",
    slug: "dry-to-very-dry-skin",
    headline: "Ceramide-rich moisturizers, milky toners, and peptide lip balms.",
    description: "Cosmetic barrier-comforting formulas with ceramides, peptides, squalane, and panthenol to hydrate dry skin and lips.",
    recommendedSteps: ["Ceramides Milky Toner", "Barrier Repair Moisturizer", "7% Ceramides Pillow Cream"],
    audience: "Dry, flaky, or seasonal tight skin seeking lipid replenishment without harsh stripping surfactants.",
    cautions: "Avoid hot-water over-washing and pause strong exfoliants if flaking or tightness worsens.",
    lastReviewedAt: "2026-12-05T00:00:00.000Z",
    sources: [
      { label: "AAD — How to Care for Dry Skin", url: "https://www.aad.org/public/everyday-care/skin-care-basics/dry/dermatologists-tips-relieve-dry-skin" },
    ],
    faqs: [
      { question: "Which HYPHEN moisturizer suits very dry skin vs normal skin?", answer: "2% Ceramide-Peptide Barrier Repair Moisturizer suits everyday dry skin, while 7% Ceramides Rich Pillow Cream provides heavier overnight lipid support." },
    ],
  },
  {
    id: "con-oily-acne",
    name: "Oily & Acne Prone Skin",
    slug: "oily-acne-prone-skin",
    headline: "Oil-free Cica Exosomes, 2% Salicylic/AHA-BHA cleansers, and matte UV protection.",
    description: "Lightweight, non-greasy cosmetic formulations tailored for sebum control and balanced daily hydration in Indian humidity.",
    recommendedSteps: ["2% AHA BHA Cleanser", "2% Cica Exosomes Moisturizer", "Matte Max SPF 70+"],
    audience: "Combination, oily, and blemish-prone skin preferring non-comedogenic oil-free emulsions and matte sunscreens.",
    cautions: "Do not over-strip oily skin with multiple salicylic washes in one day; consult a dermatologist for persistent cystic or inflammatory acne.",
    lastReviewedAt: "2026-12-05T00:00:00.000Z",
    sources: [
      { label: "AAD — Skincare Routine for Oily Skin", url: "https://www.aad.org/public/everyday-care/skin-care-basics/dry/oily-skin" },
    ],
    faqs: [
      { question: "Does oily skin still need moisturizer?", answer: "Yes. Dehydrated oily skin benefits from a lightweight oil-free moisturizer such as Cica Exosomes Hydra Balance." },
    ],
  },
  {
    id: "con-aging",
    name: "Aging & Skin Support",
    slug: "aging-skin-support",
    headline: "0.05% & 0.1% Retinal Reset serums paired with 10% Peptide + 2% Copper Peptide.",
    description: "PM cellular-renewal actives and multi-peptide support paired with daytime broad-spectrum SPF.",
    recommendedSteps: ["10% Peptide Copper Serum", "0.1% Retinal Reset Pro", "Barrier Repair Moisturizer"],
    audience: "Adults introducing gentle beginner retinal (0.05%) or stepping up to advanced 0.1% Retinal with barrier support.",
    cautions: "Introduce retinal gradually at night and wear broad-spectrum sunscreen daily.",
    lastReviewedAt: "2026-12-05T00:00:00.000Z",
    sources: [
      { label: "DermNet NZ — Topical Retinoids", url: "https://dermnetnz.org/topics/topical-retinoids" },
    ],
    faqs: [
      { question: "Can peptides and retinal be used in the same week?", answer: "Yes, use 10% Peptide + Copper Peptide in your morning or non-retinal nights and Retinal Reset 2–3 evenings weekly." },
    ],
  },
  {
    id: "con-sensitive",
    name: "Sensitive Skin",
    slug: "sensitive-skin",
    headline: "3% Panthenol, Madecassoside, and gentle microbiome-supporting care.",
    description: "Fragrance-mindful, soothing hydration formulas centered around Panthenol, Madecassoside, Ceramides, and fermented rice filtrate.",
    recommendedSteps: ["Hydra Biome Mist", "SOS Recovery Cream", "100% Mineral Sun Milk"],
    audience: "Easily reactive or sensitized skin needing gentle daily soothing and mineral photoprotection.",
    cautions: "Always perform a 24-hour patch test on the inner forearm before applying any new product to sensitive facial skin.",
    lastReviewedAt: "2026-12-05T00:00:00.000Z",
    sources: [
      { label: "DermNet NZ — Sensitive Skin Overview", url: "https://dermnetnz.org/topics/sensitive-skin" },
    ],
    faqs: [
      { question: "How should I simplify a routine when my skin feels reactive?", answer: "Stick to a gentle cleanser, SOS Recovery Cream (3% Panthenol & Madecassoside), and mineral SPF until comfort returns." },
    ],
  },
];

export const SEED_ROUTINES: Routine[] = [
  {
    id: "rt-am-glow",
    name: "AM Glow & Protect Routine",
    slug: "am-glow-essentials",
    timeOfDay: "AM",
    skinType: "All Skin Types",
    description: "Cleanse with 10% Fermented Rice Water, brighten with 10% Vitamin C, and shield with Matte Max SPF 70+.",
    steps: [
      {
        stepNumber: 1,
        label: "Cleanse",
        productSlug: "10-fermented-rice-water-brightening-cleanser-1-vitamin-c-0-5-glycolic-acid-200-ml",
        note: "10% Fermented Rice Water + 1% Vit C + 0.5% Glycolic Acid.",
      },
      {
        stepNumber: 2,
        label: "Treat",
        productSlug: "10-vitamin-c-serum-with-1-vitamin-e-ferulic-acid-clinically-tested",
        note: "10% Vitamin C with 1% Vit E + Ferulic Acid.",
      },
      {
        stepNumber: 3,
        label: "Protect",
        productSlug: "matte-max-velvet-touch-sunscreen-spf-70-pa",
        note: "Matte Max Velvet Touch Sunscreen SPF 70+ PA++++.",
      },
    ],
    bundlePricePaise: 152300,
  },
  {
    id: "rt-pm-repair",
    name: "PM Cellular Reset & Barrier Routine",
    slug: "pm-barrier-reset",
    timeOfDay: "PM",
    skinType: "Dry, Normal & Aging-Support",
    description: "Hydrate with Ceramides Milky Toner, renew overnight with 0.1% Retinal Reset Pro, and seal with 2% Ceramide-Peptide cream.",
    steps: [
      {
        stepNumber: 1,
        label: "Tone",
        productSlug: "hydrating-ceramide-toner-essence",
        note: "Ceramides Milky Toner Essence with 5% Rice Water.",
      },
      {
        stepNumber: 2,
        label: "Renew",
        productSlug: "0-1-retinal-reset-serum-pro-advanced",
        note: "0.1% Retinal Reset Serum Pro 30ml.",
      },
      {
        stepNumber: 3,
        label: "Seal",
        productSlug: "barrier-repair-moisturizer-with-2-ceramide-peptide-complex-100-ml",
        note: "Barrier Repair Moisturizer with 2% Ceramide-Peptide Complex.",
      },
    ],
    bundlePricePaise: 171900,
  },
];

export const SEED_ARTICLES: EditorialArticle[] = [
  {
    id: "art-vitc-guide",
    title: "Why Vitamin C Needs Vitamin E & Ferulic Acid",
    slug: "why-vitamin-c-needs-vitamin-e-and-ferulic-acid",
    category: "Ingredient Science",
    excerpt: "How antioxidant synergy stabilizes Vitamin C and supports daytime photoprotection in Indian climates.",
    directAnswer:
      "Pairing Vitamin C with 1% Vitamin E and Ferulic Acid improves antioxidant formula stability and supports defense against daily UV-induced free radicals when worn beneath SPF 50+ or SPF 70+ sunscreen.",
    content: [
      "L-Ascorbic and stabilized Vitamin C derivatives oxidize quickly when exposed to heat, light, and air. Formulating Vitamin C alongside alpha-tocopherol (Vitamin E) and Ferulic Acid regenerates antioxidant capacity on the skin surface.",
      "Morning application order: Cleanse gently with 10% Fermented Rice Water Cleanser, pat 2–3 drops of 10% Vitamin C Serum onto dry or slightly damp skin, follow with Barrier Repair Moisturizer if needed, and seal with broad-spectrum sunscreen SPF 50+ or SPF 70+.",
      "Caution: Patch test first on sensitive skin and avoid layering high-percentage AHA/BHA acids immediately under Vitamin C if you experience tingling.",
    ],
    readTimeMinutes: 4,
    author: "HYPHEN Editorial & Formulation Desk",
    publishedAt: "2026-11-12T00:00:00.000Z",
    lastReviewedAt: "2026-12-05T00:00:00.000Z",
    status: "published",
    imageUrl: "/assets/products/10-vitamin-c-serum-with-1-vitamin-e-ferulic-acid-clinically-tested/main.jpg",
    relatedProductSlugs: [
      "10-vitamin-c-serum-with-1-vitamin-e-ferulic-acid-clinically-tested",
      "matte-max-velvet-touch-sunscreen-spf-70-pa",
      "10-fermented-rice-water-brightening-cleanser-1-vitamin-c-0-5-glycolic-acid-200-ml",
    ],
    sources: [
      { label: "Lin et al., Ferulic acid stabilizes topical Vitamins C and E (PubMed)", url: "https://pubmed.ncbi.nlm.nih.gov/16185284/" },
      { label: "AAD — Daily Sunscreen Application Guidance", url: "https://www.aad.org/public/everyday-care/sun-protection" },
    ],
    faqs: [
      { question: "Should I apply Vitamin C serum in the morning or at night?", answer: "Morning application under sunscreen is ideal so antioxidants work alongside UV filters throughout the day." },
      { question: "Can I layer Vitamin C with ceramide moisturizer?", answer: "Yes, apply your Vitamin C serum first and lock it in with a ceramide moisturizer before sunscreen." },
    ],
  },
  {
    id: "art-barrier-repair",
    title: "Rebuilding a Compromised Skin Barrier",
    slug: "how-to-rebuild-a-compromised-skin-barrier",
    category: "Barrier Health",
    excerpt: "When skin feels tight, stings, or flakes, simplify down to ceramides, peptides, panthenol, and gentle cleansers.",
    directAnswer:
      "To support a compromised skin barrier, pause strong exfoliating acids and high-strength retinoids for 1–2 weeks and rely on a non-stripping cleanser, 3% Panthenol or 2%–7% Ceramide-Peptide moisturizer, and broad-spectrum SPF.",
    content: [
      "Signs of a stressed moisture barrier include sudden tightness after washing, stinging when applying water-based serums, and patchy dryness around the cheeks or nose.",
      "Reset routine: Replace exfoliating scrubs with a gentle Rice Water Cleanser, mist with Hydra Biome Ampoule Mist for soothing hydration, and seal with 2% Ceramide-Peptide Barrier Repair Moisturizer or 3% Panthenol SOS Recovery Cream.",
      "Caution: If persistent burning, swelling, or suspected dermatitis continues beyond a week of gentle care, consult a qualified dermatologist.",
    ],
    readTimeMinutes: 3,
    author: "HYPHEN Editorial & Formulation Desk",
    publishedAt: "2026-11-24T00:00:00.000Z",
    lastReviewedAt: "2026-12-05T00:00:00.000Z",
    status: "published",
    imageUrl: "/assets/products/barrier-repair-moisturizer-with-2-ceramide-peptide-complex-100-ml/main.jpg",
    relatedProductSlugs: [
      "barrier-repair-moisturizer-with-2-ceramide-peptide-complex-100-ml",
      "hydrating-ceramide-toner-essence",
      "sos-recovery-cream-3-panthenol-medecassoside-for-repair-30g",
    ],
    sources: [
      { label: "DermNet NZ — Emollients, Ceramides & Barrier Function", url: "https://dermnetnz.org/topics/emollients-and-moisturisers" },
    ],
    faqs: [
      { question: "How long does barrier comfort take to improve?", answer: "Minor dehydration tightness often eases within 5–10 days of consistent gentle cleansing and ceramide moisturizing." },
    ],
  },
  {
    id: "art-retinal-beginner",
    title: "How to Introduce Retinal Into a Beginner Routine",
    slug: "how-to-introduce-retinal-into-a-routine",
    category: "Night Renewal",
    excerpt: "Understand the difference between 0.05% beginner retinal and 0.1% Retinal Reset Pro, evening frequency, and buffering.",
    directAnswer:
      "Start with a low-strength 0.05% Retinal serum 2–3 nights a week onto clean, completely dry skin at night, pair it with a ceramide moisturizer, and wear broad-spectrum SPF 50+ or SPF 70+ every morning.",
    content: [
      "Retinal (Retinaldehyde) converts directly to retinoic acid in one step, offering smoother evening texture support at lower concentrations than traditional retinol.",
      "Beginner pacing: Weeks 1–3 use 0.05% Retinal Reset Serum twice weekly. Once acclimated without flaking or redness, gradually increase frequency or transition to 0.1% Retinal Reset Serum Pro.",
      "Moisturizer sandwich tip: Dry or sensitive beginners can apply a thin layer of 2% Ceramide-Peptide Barrier Repair Moisturizer, apply a pea-sized drop of Retinal, and seal with moisturizer again.",
      "Caution: Avoid using Retinal on the same night as glycolic or salicylic acid exfoliants, and discontinue use during pregnancy or breastfeeding unless advised by a doctor.",
    ],
    readTimeMinutes: 4,
    author: "HYPHEN Editorial & Formulation Desk",
    publishedAt: "2026-12-01T00:00:00.000Z",
    lastReviewedAt: "2026-12-05T00:00:00.000Z",
    status: "published",
    imageUrl: "/assets/products/0-1-retinal-reset-serum-pro-advanced/main.jpg",
    relatedProductSlugs: [
      "0-05-retinal-reset-serum-beginner-friendly",
      "0-1-retinal-reset-serum-pro-advanced",
      "barrier-repair-moisturizer-with-2-ceramide-peptide-complex-100-ml",
    ],
    sources: [
      { label: "DermNet NZ — Topical Retinoids Usage & Side Effects", url: "https://dermnetnz.org/topics/topical-retinoids" },
    ],
    faqs: [
      { question: "Can beginners start directly with 0.1% Retinal Reset Serum Pro?", answer: "True beginners are better served by 0.05% Retinal Reset Serum first; 0.1% Pro is intended for retinoid-experienced routines." },
      { question: "Can I use Retinal during the day?", answer: "No. Apply retinal only in the evening and protect skin with broad-spectrum sunscreen the following morning." },
    ],
  },
  {
    id: "art-tranexamic-dark-spots",
    title: "What Is Tranexamic Acid in Skincare for Dark Spots?",
    slug: "what-is-tranexamic-acid-in-skincare",
    category: "Brightening & Tone",
    excerpt: "How 3%–4% Tranexamic Acid works alongside Kojic Acid and daily sunscreen to target uneven tone and post-acne marks.",
    directAnswer:
      "Topical Tranexamic Acid (3%–4%) is a cosmetic brightening active used to improve the visible appearance of stubborn dark spots and post-acne marks, pairing well with Kojic Acid, Niacinamide, and mandatory daily sunscreen.",
    content: [
      "Tranexamic Acid helps reduce the appearance of localized discoloration and uneven tone without the harsh stinging commonly associated with strong peeling acids.",
      "Within HYPHEN's lineup, Dual Phase De-pigmentation Serum delivers 4% Tranexamic Acid in a shake-to-mix bi-phasic formula, while Advanced Glow Serum pairs 3% Tranexamic Acid with 2% Kojic Acid.",
      "Pair brightening serums with daily photoprotection such as Matte Max SPF 70+ PA++++ because unprotected sun exposure reverses pigmentation progress.",
    ],
    readTimeMinutes: 4,
    author: "HYPHEN Editorial & Formulation Desk",
    publishedAt: "2026-12-02T00:00:00.000Z",
    lastReviewedAt: "2026-12-05T00:00:00.000Z",
    status: "published",
    imageUrl: "/assets/products/dual-phasic-advance-de-pigmentation-serum-30ml/main.jpg",
    relatedProductSlugs: [
      "dual-phasic-advance-de-pigmentation-serum-30ml",
      "advanced-de-pigmentation-serum",
      "matte-max-velvet-touch-sunscreen-spf-70-pa",
    ],
    sources: [
      { label: "Topical Tranexamic Acid Clinical Literature (PubMed)", url: "https://pubmed.ncbi.nlm.nih.gov/30854695/" },
    ],
    faqs: [
      { question: "Can Tranexamic Acid be used twice a day?", answer: "Yes, gentle 3%–4% cosmetic formulations can be used AM and PM unless skin sensitivity occurs." },
    ],
  },
  {
    id: "art-peptide-lip-balm",
    title: "How to Use a Peptide Lip Balm for Dry Lips",
    slug: "how-to-use-peptide-lip-balm",
    category: "Lip Care",
    excerpt: "Why 1% Vitamin E, 2% Squalane, and peptides help condition chapped lips better than waxy balms alone.",
    directAnswer:
      "Apply a thin layer of HYPHEN Vitamin Infused Peptide Lip Balm (with 1% Vitamin E and 2% Squalane) across clean lips morning, afternoon, and as an overnight mask to cushion dry, chapped lips.",
    content: [
      "Lip skin is thinner than facial skin and lacks oil glands, making it prone to dehydration from wind, air conditioning, and sun exposure.",
      "Combining humectant peptides with conditioning lipids like 2% Squalane and 1% Vitamin E helps soften dry texture and keep moisture sealed without heavy stickiness.",
      "Choose clear Vanilla for overnight conditioning or sheer tinted shades like Hazel, Vintage, Marshmallow, or Peach for everyday wear.",
    ],
    readTimeMinutes: 3,
    author: "HYPHEN Editorial & Formulation Desk",
    publishedAt: "2026-12-03T00:00:00.000Z",
    lastReviewedAt: "2026-12-05T00:00:00.000Z",
    status: "published",
    imageUrl: "/assets/products/vitamin-infused-peptide-lip-balm-vanilla-10g/main.jpg",
    relatedProductSlugs: [
      "vitamin-infused-peptide-lip-balm-vanilla-10g",
      "vip-hazel-lip-balm-with-1-vit-e-2-squalane-peptides-10g",
      "vip-jelly-glaze-lip-balm-1-vit-e-peptides-10g",
    ],
    sources: [
      { label: "AAD — Dermatologists' Tips for Dry, Chapped Lips", url: "https://www.aad.org/public/everyday-care/skin-care-basics/dry/heal-dry-chapped-lips" },
    ],
    faqs: [
      { question: "Does Peptide Lip Balm help severely dry lips overnight?", answer: "Applying a slightly thicker layer of Vitamin Infused Peptide Lip Balm before bed acts as an overnight conditioning lip mask." },
    ],
  },
];

export const SEED_COUPONS: Coupon[] = [
  {
    id: "cpn-welcome10",
    code: "GLOW10",
    description: "10% off on orders above INR 699",
    type: "percentage",
    value: 10,
    minOrderPaise: 69900,
    maxDiscountPaise: 30000,
    isActive: true,
  },
  {
    id: "cpn-flat100",
    code: "HYPHEN100",
    description: "Flat INR 100 off on orders above INR 999",
    type: "fixed_paise",
    value: 10000,
    minOrderPaise: 99900,
    isActive: true,
  },
  {
    id: "cpn-welcome5",
    code: "WELCOME",
    description: "5% off welcome treat on all prepaid orders",
    type: "percentage",
    value: 5,
    minOrderPaise: 0,
    maxDiscountPaise: 20000,
    isActive: true,
  },
  {
    id: "cpn-hyphen15",
    code: "HYPHEN15",
    description: "15% off on orders above INR 1,499",
    type: "percentage",
    value: 15,
    minOrderPaise: 149900,
    maxDiscountPaise: 45000,
    isActive: true,
  },
];

// Genuine verified customer reviews synced from https://letshyphen.com/ (Judge.me).
export const SEED_REVIEWS: Review[] = VERIFIED_SEED_REVIEWS;
