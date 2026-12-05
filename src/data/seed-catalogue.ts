import { VERIFIED_PRODUCTS } from "@/data/verified-catalogue.generated";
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

export const SEED_PRODUCTS: Product[] = VERIFIED_PRODUCTS;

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
  },
];

export const SEED_CONCERNS: SkinConcern[] = [
  {
    id: "con-dark-spots",
    name: "Dark Spots & Pigmentation",
    slug: "dark-spots-pigmentation",
    headline: "Targeted brightening with Vitamin C, Tranexamic Acid, and Kojic Acid.",
    description: "Products mapped directly from the HYPHEN Dark Spots & Pigmentation collection.",
    recommendedSteps: ["Rice Water Cleanser", "10% Vitamin C Serum", "4% TXA Dual Phase Serum", "SPF 50+ Sunscreen"],
  },
  {
    id: "con-dry-skin",
    name: "Dry to Very Dry Skin",
    slug: "dry-to-very-dry-skin",
    headline: "Ceramide-rich moisturizers, milky toners, and peptide lip balms.",
    description: "Products mapped directly from the HYPHEN Dry to Very Dry Skin collection.",
    recommendedSteps: ["Ceramides Milky Toner", "Barrier Repair Moisturizer", "7% Ceramides Pillow Cream"],
  },
  {
    id: "con-oily-acne",
    name: "Oily & Acne Prone Skin",
    slug: "oily-acne-prone-skin",
    headline: "Oil-free Cica Exosomes, 2% Salicylic/AHA-BHA cleansers, and matte UV protection.",
    description: "Products mapped directly from the HYPHEN Oily & Acne Prone Skin collection.",
    recommendedSteps: ["2% AHA BHA Cleanser", "2% Cica Exosomes Moisturizer", "Matte Max SPF 70+"],
  },
  {
    id: "con-aging",
    name: "Aging & Skin Support",
    slug: "aging-skin-support",
    headline: "0.05% & 0.1% Retinal Reset serums paired with 10% Peptide + 2% Copper Peptide.",
    description: "Products mapped directly from the HYPHEN Aging & Skin Support collection.",
    recommendedSteps: ["10% Peptide Copper Serum", "0.1% Retinal Reset Pro", "Barrier Repair Moisturizer"],
  },
  {
    id: "con-sensitive",
    name: "Sensitive Skin",
    slug: "sensitive-skin",
    headline: "3% Panthenol, Madecassoside, and gentle microbiome-supporting care.",
    description: "Products mapped directly from the HYPHEN Sensitive Skin collection.",
    recommendedSteps: ["Hydra Biome Mist", "SOS Recovery Cream", "100% Mineral Sun Milk"],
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
    excerpt: "How antioxidant synergy stabilizes Vitamin C and supports daytime photoprotection.",
    content: [
      "Stabilized Vitamin C paired with Vitamin E and Ferulic Acid defends against daily oxidative stress from UV and urban pollution.",
      "Apply your antioxidant serum onto cleansed skin in the morning before moisturizer and broad-spectrum SPF 50+ or SPF 70+ sunscreen.",
    ],
    readTimeMinutes: 4,
    author: "HYPHEN Formulation Desk",
    publishedAt: "2026-11-12T00:00:00.000Z",
    status: "published",
    imageUrl: "/assets/products/10-vitamin-c-serum-with-1-vitamin-e-ferulic-acid-clinically-tested/main.jpg",
    relatedProductSlugs: [
      "10-vitamin-c-serum-with-1-vitamin-e-ferulic-acid-clinically-tested",
      "matte-max-velvet-touch-sunscreen-spf-70-pa",
    ],
  },
  {
    id: "art-barrier-repair",
    title: "Rebuilding a Compromised Skin Barrier",
    slug: "how-to-rebuild-a-compromised-skin-barrier",
    category: "Barrier Health",
    excerpt: "When skin feels tight or sensitized, prioritize ceramides, panthenol, and gentle cleansers.",
    content: [
      "Pause strong exfoliating acids when your skin barrier feels compromised and switch to a pH-balanced cleanser, a ceramide milky essence, and a ceramide-peptide moisturizer.",
    ],
    readTimeMinutes: 3,
    author: "HYPHEN Formulation Desk",
    publishedAt: "2026-11-24T00:00:00.000Z",
    status: "published",
    imageUrl: "/assets/products/barrier-repair-moisturizer-with-2-ceramide-peptide-complex-100-ml/main.jpg",
    relatedProductSlugs: [
      "barrier-repair-moisturizer-with-2-ceramide-peptide-complex-100-ml",
      "hydrating-ceramide-toner-essence",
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
];

// Genuine reviews only — never fabricate synthetic reviews.
export const SEED_REVIEWS: Review[] = [];
