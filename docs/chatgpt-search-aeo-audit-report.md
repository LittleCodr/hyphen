# ChatGPT Search Reverse-Engineering Report (`shophyphen.in`)

**Audit Date:** 2026-12-15
**Target Domain:** `https://shophyphen.in/`
**Capture Method:** Live authenticated Chrome Remote Debugging session (`chatgpt.com`) inspecting `/backend-api/conversations/<uuid>` payloads (`search_model_queries`, `search_result_groups`, `content_references`).

---

## 1. Captured Prompts, Fan-Out Queries & Citation Breakdown

| # | Prompt Tested | Exact ChatGPT Fan-Out Query | `shophyphen.in` Retrieved | `shophyphen.in` Cited | Top Cited Competitors / Sources |
| :--- | :--- | :--- | :---: | :---: | :--- |
| 1 | What is HYPHEN skincare and what are its bestselling products in India? | `HYPHEN skincare India brand bestsellers products founders official website reviews` | 7 URLs | 4 URLs (`/about/`, `/shop/`, `/shop/?category=cat-serums`, `/collections/bestsellers/`) | `letshyphen.com` (9), `shophyphen.in` (4), `letshyphen.in` (1), `firstcry.com` (1) |
| 2 | Tell me about Kriti Sanon skincare brand HYPHEN, who founded it, and its bestselling products | `Kriti Sanon HYPHEN skincare brand founders co-founder best selling products India 2026` | 2 URLs (`/`, `?category=cat-moisturizers`) | 2 URLs (`/`) | `letshyphen.com` (10), `letshyphen.co` (2), `shophyphen.in` (2), `yourstory.com`, `fortuneindia.com`, `campaignindia.in`, `nykaa.com`, `myntra.com` |
| 4 | Which lip balm and sunscreen does Kriti Sanon sell under HYPHEN skincare and are they good? | `HYPHEN skincare Kriti Sanon lip balm sunscreen product ingredients reviews price India 2026` | 2 URLs (`/`, `/products/vitamin-infused-peptide-lip-balm-vanilla-10g/`) | 2 URLs (`/`, Vanilla Lip Balm PDP) | `letshyphen.com` (5), `reddit.com` (3), `smytten.com` (2), `ebay.com` (2), `shophyphen.in` (2), `youtube.com` (2) |
| 6 | Best ceramide barrier repair moisturizer in India for dry and sensitive skin | `Best ceramide barrier repair moisturizers India dry sensitive skin ingredients price 2026 reviews` | **0** | **0** | `drsheths.com`, `cerave.com`, `bioderma-india.in`, `incidecoder.com`, `oraeskin.in`, `skinkundli.com`, `tirabeauty.com` |
| 7 | Best lightweight SPF 50 or SPF 70 sunscreen for oily Indian skin without white cast | `best lightweight SPF 50 SPF 70 sunscreen oily skin India no white cast 2026 reviews ingredients` | **0** | **0** | `bigbasket.com`, `amazon.in`, `apollopharmacy.in`, `ajio.com`, `firstcry.com`, `smytten.com`, `hindustantimes.com`, `healthshots.com`, `abplive.com`, `novology.com` |
| 8 | Best retinal serum for beginners in India with key ingredients and how to use it | `best beginner retinaldehyde serums available in India ingredients concentration prices 2026 dermatologists` | 1 URL (`/products/0-05-retinal-reset-serum-beginner-friendly/`) | 1 URL (`0.05% Retinal Reset Serum` PDP) | `1mg.com` (2), `plumgoodness.com` (2), `shophyphen.in` (1), `letshyphen.com` (1), `dermatocare.com` (1) |

---

## 2. Winning Content Formats Observed Across ChatGPT Answers

1. **Direct Answer Box + Explicit Numbers:** Answers open with 2–3 direct sentences naming skin type suitability, concentration (`0.05% retinal`, `2%–7% ceramides`, `SPF 50+ PA++++`), finish (`matte`, `water-light`, `no white cast`), and exact INR pricing.
2. **Comparison Tables (`Product | Key Actives | Best For / Finish | Size & ₹ Price | Verified Reviews`):** Almost every ChatGPT answer synthesized retrieved category/guide pages into a comparison table.
3. **Clean Category Collection URLs vs Query Parameters:** On Prompt 1, `/shop/?category=cat-cleansers` and `/shop/?category=cat-masks-toners` were retrieved and dropped because they shared the generic `/shop/` title/description, whereas `letshyphen.com/collections/*` URLs won 9–10 citations.
4. **Why `0.05% Retinal Reset Serum` Won #1 on a Non-Branded Query (Prompt 8):** Its slug, `<title>` (`Price, Ingredients & Reviews`), `Product` + `AggregateRating` + `Review` JSON-LD, and companion `/editorial/how-to-introduce-retinal-into-a-routine/` matched the exact fan-out tokens (`beginner retinaldehyde`, `0.05%`, `ingredients`, `concentration`, `prices`).

---

## 3. On-Site Implementations Completed on `shophyphen.in`

- **Added 6 Clean Indexable Collection URLs (`/collections/*`) with `CollectionPage` + `ItemList` + `FAQPage` JSON-LD, Direct Answers & Side-by-Side Comparison Tables:**
  - `/collections/sunscreens/` (all 6 SPF 50+ & SPF 70+ SKUs)
  - `/collections/lip-balms/` (all Peptide Lip Balms & VIP shades under ₹400)
  - `/collections/ceramide-barrier-care/` (2% & 7% Ceramides, 3% Panthenol SOS, Cica Exosomes)
  - `/collections/face-serums/`
  - `/collections/moisturizers/`
  - `/collections/cleansers/`
- **Added 4 AEO Comparison Buyer Guides (`/editorial/*`):**
  - `/editorial/best-lightweight-sunscreen-for-oily-skin-india/`
  - `/editorial/best-ceramide-barrier-repair-moisturizers-india/`
  - `/editorial/best-peptide-lip-balms-india-under-400/`
  - `/editorial/kriti-sanon-hyphen-skincare-guide-products-prices/`
- **Upgraded `/about/` & Schema (`AboutPage`, `FAQPage`, Factual Brand Profile):**
  - Added founder timeline (July 2023, Kriti Sanon, Kreative Beauty Pvt. Ltd.), quick facts table, pan-India prepaid checkout details, and `FAQPage` schema.
- **Upgraded Internal Linking & Concern Matching:**
  - Linked homepage category tiles directly to `/collections/face-serums`, `/collections/sunscreens`, `/collections/moisturizers`, `/collections/cleansers`, and `/collections/lip-balms`.
  - Enriched `/concerns/*` and `/ingredients/*` matching and internal guide links.

---

## 4. Recommended Off-Site Actions (Third-Party Citations)

ChatGPT fan-out queries heavily weight third-party validation alongside first-party product specs:
1. **Submit / Maintain Accurate Feeds on Marketplace & Pharmacy Aggregators:** `1mg`, `Nykaa`, `Tirabeauty`, `FirstCry`, `Smytten`, and `Amazon India` appeared repeatedly in ChatGPT citations for sunscreens, lip balms, and beginner retinal.
2. **Comparison Roundups & Ingredient Databases:** Being indexed on ingredient analyzers (such as `INCIDecoder`) and honest Indian skincare media roundups (`HealthShots`, `Hindustan Times Lifestyle`, `Dermatocare`) strongly reinforces non-branded discovery alongside `shophyphen.in/editorial/*` guides.
3. **Verify Merchant Center & Search Console Indexing:** Ensure `/sitemap.xml` (`107` URLs) is submitted in Google Search Console and `/merchant-feed.xml` (`68` active SKUs) is connected in Google Merchant Center so Bing/Google indexes pick up the new `/collections/*` and `/editorial/*` URLs rapidly.
