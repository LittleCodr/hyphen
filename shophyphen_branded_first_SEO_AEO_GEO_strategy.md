# HYPHEN / SHOPHYPHEN.IN

## Branded-First SEO, AEO & GEO Growth Strategy

### Implementation specification for Next.js + Firebase commerce

**Target domain:** `https://shophyphen.in/`\
**Brand / reference:** HYPHEN skincare\
**Primary market:** India\
**Primary language:** English (India); add Hindi only where real demand
and a genuinely localized experience justify it.\
**Purpose:** Implementation-ready SEO strategy, keyword map,
page-by-page requirements, structured data, Merchant Center, AEO/GEO,
measurement and engineering acceptance criteria.

------------------------------------------------------------------------

# 0. Executive direction

## 0.1 Strategic thesis

Do not launch this fresh domain by trying to win broad, highly
competitive head terms such as sunscreen, face wash, hair serum,
moisturizer, vitamin C serum or skincare products. These are broad,
commercially competitive queries dominated by established brands,
retailers, marketplaces and publishers.

The initial organic-growth strategy should be **branded-first,
product-specific and intent-led**:

1.  Capture people already searching for HYPHEN.
2.  Capture searches combining HYPHEN with an exact product, active,
    concern, size, variant or use case.
3.  Capture searches connecting Kriti Sanon with HYPHEN, but only with
    accurate and authorized brand language.
4.  Build product and collection pages that answer specific purchase
    questions.
5.  Build useful ingredient, skin-concern and routine resources that
    internally link to relevant products.
6.  Expand gradually into non-branded long-tail category queries after
    crawlability, product relevance, content quality and external brand
    recognition improve.

This is a prioritization strategy, not a claim that branded terms are
automatically easy. The official brand site may already own much of the
branded demand. A new domain must establish its legitimacy, relationship
to the brand, unique value and trust. If `shophyphen.in` is not an
authorized official sales channel, it must not impersonate the official
brand or imply endorsement.

## 0.2 Non-negotiable authorization and truth gate

Before publishing brand-led SEO:

-   Confirm written authorization to use the HYPHEN name, logo, product
    photography, packaging imagery, campaign assets, brand copy and
    founder/celebrity imagery.
-   Confirm that `shophyphen.in` is an authorized domain or clearly
    disclose the actual relationship (authorized retailer, distributor,
    reseller or independent editorial site).
-   Confirm permission and approved wording for references to Kriti
    Sanon.
-   Do not use "official HYPHEN website", "official HYPHEN store",
    "Kriti Sanon's official store", "co-founded by Kriti Sanon" or
    equivalent wording unless factually correct and authorized.
-   Do not imply that Kriti Sanon endorses this particular domain,
    checkout, seller or product listing unless documented.
-   Do not invent founder quotes, clinical claims, ingredient
    concentrations, benefits, awards, certifications, ratings or
    customer testimonials.

If authorization is not confirmed, stop the brand-impersonation portion
of implementation. Use truthful retailer/reseller language and obtain
legal approval before publishing trademark-led landing pages or
celebrity-led metadata.

## 0.3 What success means

The objective is not "rank #1 for every keyword." No agent or SEO vendor
can guarantee that. Success means: - Valuable pages are crawlable,
indexable and technically sound. - Google can understand the site,
operator, products and relationship between pages. - The domain earns
relevant branded impressions and clicks where it is eligible to
compete. - Product pages receive qualified organic visits and convert. -
Merchant Center product data is accurate and eligible. - Useful
editorial pages attract non-branded discovery and support product
journeys. - The site becomes a credible source for people and answer
engines. - Organic revenue, assisted conversions and returning customers
improve over time.

------------------------------------------------------------------------

# 1. Research and keyword intelligence workflow

## 1.1 Do not fabricate keyword metrics

The agent must not invent monthly search volume, keyword difficulty,
CPC, traffic potential or ranking forecasts.

Use these sources, recording the date and geography for every export:

1.  Google Search Console (GSC): actual queries, impressions, clicks,
    CTR, position, landing pages.
2.  Google Keyword Planner: directional India search demand and
    advertiser competition.
3.  Google Trends: relative interest and seasonality, not absolute
    search volume.
4.  Google autocomplete and related searches: language and query
    variations.
5.  Google SERP review: ranking page types, competitors, shopping
    results, AI features and intent.
6.  Google Merchant Center: product diagnostics and feed performance.
7.  Site search: real product names, concerns and customer vocabulary.
8.  Customer support, reviews and post-purchase questions: real language
    and objections.
9.  Bing Webmaster Tools and other search analytics where available.
10. Approved third-party keyword tools, treated as estimates rather than
    ground truth.

For every keyword record: - Exact query - Query cluster - Country /
language - Intent - Branded / non-branded - Current ranking URL, if
any - Search volume source and date (if available) - SERP features -
Ranking difficulty assessment - Business relevance - Conversion
relevance - Target URL - Priority - Content gap - Status

## 1.2 Keyword priority model

Score each cluster from 1--5:

  -----------------------------------------------------------------------
  Factor                              Meaning
  ----------------------------------- -----------------------------------
  Brand relevance                     How directly the query relates to
                                      HYPHEN and its actual catalogue

  Purchase intent                     How close the searcher is to
                                      evaluating or buying

  Product fit                         Whether the site has a real
                                      product/page that satisfies the
                                      intent

  SERP attainability                  Whether current results leave a
                                      realistic opening

  Conversion value                    Expected commercial relevance, not
                                      just traffic potential

  Evidence confidence                 How much actual query/SERP data
                                      supports the opportunity
  -----------------------------------------------------------------------

Prioritize queries with high brand relevance, product fit, purchase
intent and evidence confidence. Do not prioritize a high-volume query if
the website cannot satisfy the intent.

## 1.3 Initial branded keyword universe

These are **seed clusters to validate**, not verified search-volume
claims.

### Brand-only and navigational

-   HYPHEN
-   HYPHEN skincare
-   Hyphen skincare India
-   HYPHEN products
-   HYPHEN official website (only if the domain is genuinely official)
-   HYPHEN online store (only if the relationship is accurate)
-   HYPHEN skincare products
-   HYPHEN beauty products
-   HYPHEN shop
-   HYPHEN product list
-   HYPHEN bestseller products
-   HYPHEN skincare range

### Brand + Kriti Sanon

Use only factually accurate and approved phrasing: - HYPHEN by Kriti
Sanon - Kriti Sanon HYPHEN skincare brand - Kriti Sanon skincare brand -
Kriti Sanon HYPHEN products - HYPHEN founder - who founded HYPHEN
skincare - Kriti Sanon beauty brand - Kriti Sanon skincare products

Do not force "Kriti Sanon" into every title or product page. Use the
name where the page genuinely discusses the brand relationship, approved
campaign, founder story or relevant product context. The association
must be accurate and legally approved.

### Brand + product / SKU

Create a cluster for every verified product and every genuinely
available variant: - HYPHEN \[exact product name\] - HYPHEN \[exact
product name\] price - HYPHEN \[exact product name\] 30ml - HYPHEN
\[exact product name\] 50ml - HYPHEN \[exact product name\]
ingredients - HYPHEN \[exact product name\] review - HYPHEN \[exact
product name\] how to use - HYPHEN \[exact product name\] for \[verified
concern\] - buy HYPHEN \[exact product name\] - HYPHEN \[exact product
name\] online

Populate these from the real Firestore catalogue. Never create product
names or sizes merely to target queries.

### Brand + ingredient / active

Examples to validate against actual formulations: - HYPHEN niacinamide
serum - HYPHEN vitamin C serum - HYPHEN ceramide moisturizer - HYPHEN
peptide lip balm - HYPHEN tranexamic acid serum - HYPHEN retinal serum -
HYPHEN sunscreen ingredients - HYPHEN \[verified active\] percentage

Only use an active ingredient phrase if it is present in the verified
formula or official product information. Do not infer percentages or
efficacy.

### Brand + concern / skin type

-   HYPHEN skincare for oily skin
-   HYPHEN products for dry skin
-   HYPHEN products for acne-prone skin
-   HYPHEN products for pigmentation
-   HYPHEN products for dark spots
-   HYPHEN products for damaged skin barrier
-   HYPHEN skincare routine for \[verified skin type\]
-   HYPHEN products for \[verified concern\]

Do not claim a product treats a medical condition. Use cosmetic wording
supported by product evidence and approved claims.

### Brand + commercial modifiers

-   HYPHEN price list
-   HYPHEN products under ₹500
-   HYPHEN bestsellers
-   HYPHEN offers
-   HYPHEN discounts
-   HYPHEN combos
-   HYPHEN skincare kits
-   HYPHEN routine kit
-   HYPHEN product review
-   HYPHEN product comparison
-   HYPHEN delivery
-   HYPHEN return policy

Only publish offer, price and availability claims that match the live
store.

## 1.4 Non-branded long-tail expansion

Do not ignore generic queries completely. Target specific, supportable
long-tail queries where the site has a genuinely useful page: - peptide
lip balm for dry lips - vanilla peptide lip balm - ceramide peptide
moisturizer for dry skin - moisturizer for compromised skin barrier -
tranexamic acid serum for dark spots - retinal serum beginner routine -
how to layer vitamin C and moisturizer - sunscreen reapplication over
makeup - skincare routine for humid Indian weather - how to use
\[verified active\] in a skincare routine

These are examples, not a publish list. Validate the SERP, actual
product fit, claim substantiation and search demand first.

------------------------------------------------------------------------

# 2. Keyword-to-page architecture

Every keyword cluster must have one primary destination. Avoid making
multiple pages compete for the same query.

## 2.1 Page ownership map

  -----------------------------------------------------------------------
  Page type         Primary keyword   Supporting themes Primary intent
                    theme                               
  ----------------- ----------------- ----------------- -----------------
  Homepage          HYPHEN skincare / HYPHEN skincare   Navigational /
                    HYPHEN products   India, HYPHEN     commercial
                                      brand, approved   
                                      Kriti Sanon       
                                      association       

  Shop all          HYPHEN products / HYPHEN skincare   Commercial
                    HYPHEN product    range, shop       
                    range             HYPHEN            

  Bestsellers       HYPHEN            most popular      Commercial
                    bestsellers       HYPHEN products,  
                                      HYPHEN            
                                      best-selling      
                                      skincare          

  Product detail    Exact HYPHEN      price,            Transactional
                    product name      ingredients,      
                                      size, review, how 
                                      to use            

  Category          HYPHEN            product range,    Commercial
  collection        \[category\]      variants,         
                                      category use      
                                      cases             

  Concern           HYPHEN products   product           Commercial /
  collection        for \[concern\]   suitability,      informational
                                      routine,          
                                      ingredient        
                                      education         

  Ingredient hub    HYPHEN            ingredient in     Informational /
                    \[ingredient\]    HYPHEN products,  commercial
                    products          how ingredient    
                                      works             

  Routine page      HYPHEN \[routine  product order,    Informational /
                    / skin type\]     morning/evening   commercial
                    routine           routine           

  Brand story /     HYPHEN brand /    approved Kriti    Navigational /
  About             HYPHEN founder    Sanon             informational
                                      association,      
                                      brand philosophy  

  Editorial / Skin  Specific question evidence-led      Informational
  School            or ingredient     explanations,     
                    query             product           
                                      references        

  Reviews           HYPHEN product    exact product +   Commercial
                    reviews           customer          research
                                      experience        

  FAQ               HYPHEN shipping,  customer          Support / trust
                    returns,          questions         
                    payments, product                   
                    FAQs                                

  Contact           HYPHEN contact /  verified support  Navigational
                    customer support  channels          

  Shipping policy   HYPHEN shipping   delivery          Support
                    policy            timelines,        
                                      charges,          
                                      serviceability    

  Returns policy    HYPHEN return /   eligibility,      Support
                    refund policy     timeline, process 
  -----------------------------------------------------------------------

## 2.2 URL conventions

Use stable, readable, lowercase URLs: - `/` - `/shop` -
`/collections/bestsellers` - `/collections/face-serums` -
`/collections/sunscreens` - `/collections/moisturizers` -
`/collections/cleansers` - `/collections/lip-care` -
`/collections/masks-toners` - `/collections/body-care` -
`/products/{verified-product-slug}` - `/concerns/{concern-slug}` -
`/ingredients/{ingredient-slug}` - `/routines/{routine-slug}` -
`/skin-school/{article-slug}` - `/pages/about` - `/pages/contact` -
`/pages/shipping-policy` - `/pages/returns-refunds` -
`/pages/privacy-policy` - `/pages/terms`

Do not rename existing URLs without a migration plan. If a URL must
change, implement a one-to-one permanent redirect and update internal
links, canonicals, sitemap and Merchant Center URLs.

## 2.3 Faceted navigation and filters

Filters can create huge numbers of low-value URLs. The agent must: -
Keep filter state usable for shoppers. - Decide deliberately which
filtered landing pages deserve indexation. - Avoid indexing every sort,
filter, price range and parameter combination. - Canonicalize duplicate
or near-duplicate combinations appropriately. - Keep crawlable links to
valuable collection and product pages. - Avoid generating indexable
empty or thin filter pages. - Use consistent pagination URLs and
canonical rules. - Ensure product discovery does not depend solely on
JavaScript click handlers.

------------------------------------------------------------------------

# 3. Page-by-page SEO implementation

## 3.1 Homepage

**Objective:** Establish clear brand/entity understanding and capture
navigational branded demand while directing users and crawlers to
important collections and products.

**Target themes:** HYPHEN skincare, HYPHEN products, HYPHEN skincare
India, HYPHEN skincare brand, approved Kriti Sanon + HYPHEN relationship
queries.

Requirements: - One clear H1 describing the brand/store accurately. -
Concise brand introduction in visible HTML text. - Clear links to shop,
bestsellers, categories, routines and Skin School. - Featured products
linked with descriptive anchor text. - Brand story with approved,
verifiable facts. - Real campaign and product images with descriptive
alt text. - Clear operator/seller identity and customer support
access. - Trust information (shipping, payment, returns and
authenticity) only where true.

**Title:** `HYPHEN Skincare & Products | [Accurate Store Identity]`\
**Description:**
`Explore [accurate relationship] HYPHEN skincare products, verified product details, ingredients, routines and current availability. Shop securely at [accurate seller identity].`

Schema: accurate `OnlineStore` / `Organization`, `WebSite`, and a
functional `SearchAction` only if the search URL actually works. Do not
add product aggregate ratings to the homepage by copying product-card
ratings.

## 3.2 Shop-all page

Serve broad branded shopping intent and provide a crawlable catalogue
hub.

-   Introductory text explaining the real catalogue.
-   Crawlable links to collections and product pages.
-   Useful filters and sorting.
-   Product count only when accurate.
-   No fake inventory or discounts.
-   Unique title and description.
-   Canonical to the clean shop URL.
-   Avoid a thin page that only repeats product cards with no context.

## 3.3 Bestsellers page

**Target themes:** HYPHEN bestsellers, best-selling HYPHEN products,
most popular HYPHEN skincare products, HYPHEN most repurchased products.

-   Products must qualify as bestsellers based on a documented
    sales/repurchase rule.
-   Explain the selection method where useful.
-   Show real product names, price, size and availability.
-   Link to individual PDPs.
-   Do not add `Product` rich-result markup to a collection page as if
    it were a single product page.
-   Do not assume a special Google rich result is guaranteed.

## 3.4 Product detail pages (PDPs)

**Objective:** Own exact branded product queries and convert high-intent
shoppers.

**Target pattern:**
`HYPHEN + exact product name + price / size / ingredients / review / how to use`.

Required visible content: - Exact product name and size. - Product
category. - Accurate short description. - Current price and MRP where
applicable. - Variant selection and variant-specific price. -
Availability and shipping information. - Full ingredient list where
available. - Active ingredients and concentrations only when verified. -
Benefits and claims supported by approved evidence. - How to use,
frequency and warnings. - Genuine customer reviews. - Product FAQs. -
Related products and relevant routines. - Seller identity and clear
purchase CTA.

**Title:**
`[Exact Product Name] – Price, Ingredients & Reviews | HYPHEN`\
**Description:**
`Explore [exact product name], [verified differentiator], ingredients, size, directions and current price. Check availability and order from [accurate seller identity].`

Each PDP needs unique metadata. Do not use the same generic description
for every product.

Image SEO: - Real product image. - Descriptive file name,
e.g. `{product-name}-front.webp`. - Useful alt text describing the
visible product, not a keyword list. - High-resolution source and
responsive `srcset`. - Correct intrinsic width/height to reduce layout
shift. - Product image near relevant product text. - Image sitemap
coverage where useful. - Do not use a campaign image as the primary
product image if it obscures the actual product.

Generate server-rendered Product structured data from the same canonical
product/variant data used by the page and checkout.

## 3.5 Category and collection pages

Each collection needs a distinct search purpose, not merely a changed
heading.

For each collection: - Unique H1. - Short useful intro. - Product grid
with crawlable PDP links. - Real category image. - Useful filter
controls. - Concise buying guide or category FAQ where it adds value. -
Links to relevant ingredients, concerns and routines. - Unique title and
meta description. - Canonical to the clean collection URL.

Possible collections: face serums, sunscreens, moisturizers, cleansers,
lip care, masks and toners, body care, routines and combos. Only create
categories that match real products and inventory.

## 3.6 Skin concern pages

Possible topics: - dark spots and pigmentation - dry skin - oily skin -
acne-prone skin - compromised skin barrier - uneven-looking skin tone -
dull-looking skin

Each page must include: 1. Plain-language explanation of the cosmetic
concern. 2. Intended audience. 3. Commonly used ingredients and evidence
supporting their cosmetic role. 4. How to choose products. 5. Sensible
routine and application order. 6. Product links only where suitability
is supported. 7. Cautions and when to seek professional medical advice.
8. Credible references for science/health claims.

Do not claim a product treats a medical condition. Do not create a
separate page for every trivial keyword variation.

## 3.7 Ingredient pages

Create hubs only for ingredients genuinely present in the catalogue or
useful to explain the product range.

Cover: - What the ingredient is. - Its cosmetic function. - Evidence
supporting stated benefits. - Common formulation context. -
Compatibility/layering considerations where supported. - Usage guidance
and cautions. - Actual HYPHEN products containing it. - Links to product
pages and routines. - Sources and review date.

Do not imply medical treatment, guaranteed outcomes or undisclosed
concentrations.

## 3.8 Routine pages

Potential structures: morning, evening, beginner, dry-skin, oily-skin,
pigmentation-focused cosmetic routine, barrier-support routine and
sunscreen routine.

Each routine must: - Have a clear audience and purpose. - Use only real
available products. - Specify product order and frequency. - Explain why
each step is included. - Include relevant cautions. - Avoid incompatible
or excessive layering advice. - Link directly to each product. - Be
authored/reviewed by a suitably qualified person for technical
skin-science claims.

## 3.9 About / brand story page

**Target themes:** HYPHEN brand, HYPHEN founder, HYPHEN skincare brand
story, Kriti Sanon HYPHEN relationship (only when approved and
accurate).

Include: - Correct legal operator and brand relationship. - Verified
brand history. - Verified founder/co-founder information. - Approved
founder/campaign imagery. - Brand philosophy and product-development
approach. - Contact and customer-care details. - Links to relevant
product and editorial pages.

Do not manufacture celebrity endorsement or imply the celebrity owns,
operates or endorses the target domain if that is untrue.

## 3.10 Skin School / editorial pages

Build a useful editorial library around specific questions, not
keyword-volume templates.

Article template: - Search-intent-matched title. - Direct answer near
the beginning. - Clear explanation and definitions. - Evidence and
source links. - Practical steps. - Limitations and cautions. -
Author/reviewer information and credentials where applicable. - Original
diagrams, demonstrations or useful imagery. - Last-reviewed date when
meaningful. - Related products only where relevant. - Links to related
articles and ingredient/concern hubs.

Potential topics to validate: - How to layer skincare products - How to
use a vitamin C serum - What does a ceramide moisturizer do? - How to
use a peptide lip balm - How to introduce retinal into a routine - How
to reapply sunscreen - What is tranexamic acid in skincare? - How to
build a simple skincare routine for Indian weather

Do not mass-generate thin articles. A smaller set of original, reviewed
resources is better than hundreds of near-duplicate pages.

## 3.11 Reviews page and review modules

-   Publish genuine customer reviews with consent and appropriate
    moderation.
-   Keep review text, attribution, date, rating and verified-purchase
    status accurate.
-   Do not fabricate or incentivize undisclosed positive reviews.
-   Do not copy reviews from another retailer without rights and
    attribution.
-   Provide a process for reporting abuse.
-   Display aggregate rating calculation and review count transparently.
-   Mark up reviews only when the visible page and Google guidelines
    support it.
-   Do not add organization-level self-serving reviews in prohibited
    contexts.
-   Never create fake review schema to obtain stars.

## 3.12 Trust and utility pages

Implement accurate and accessible About, Contact, Shipping,
Returns/Refunds, Cancellation, Privacy, Terms, Payment, FAQ and Order
Tracking pages. These may not be primary traffic drivers, but support
trust, customer support and merchant policy clarity.

------------------------------------------------------------------------

# 4. Metadata specification

## 4.1 Global rules

-   Every indexable URL needs a unique, accurate title.
-   Every important page should have a useful, unique meta description.
-   Titles must describe the page, not repeat keyword variants.
-   Avoid keyword stuffing and repetitive brand insertion.
-   Use the brand name consistently and naturally.
-   Use `en-IN` conventions where appropriate.
-   Set one canonical host and protocol.
-   Keep social metadata consistent with visible content.
-   Use absolute canonical and Open Graph URLs.
-   Do not index internal search, cart, checkout, account, wishlist,
    duplicate filter URLs or thin utility pages without a specific
    reason.
-   Do not block important CSS/JS/assets needed for rendering.
-   Do not put critical copy only inside images or videos.

## 4.2 Metadata templates

  -----------------------------------------------------------------------------------------------------
  Page                                Title template
  ----------------------------------- -----------------------------------------------------------------
  Home                                `HYPHEN Skincare & Products \| [Accurate Store Identity]`

  Shop                                `Shop HYPHEN Products \| Skincare Range & Routines`

  Bestsellers                         `HYPHEN Bestsellers \| Most Popular Products`

  Collection                          `HYPHEN [Category] \| Shop [Category] Products`

  Product                             `[Exact Product Name] \| Price, Ingredients & Details – HYPHEN`

  Concern                             `Skincare for [Concern] \| Products & Routine Guide`

  Ingredient                          `[Ingredient] in Skincare \| Benefits, Use & HYPHEN Products`

  Routine                             `[Routine Name] \| Step-by-Step Skincare Routine`

  About                               `About HYPHEN \| Brand Story & [Verified Relationship]`

  Editorial                           `[Specific Question or Topic] \| HYPHEN Skin School`

  Contact                             `Contact [Accurate Store / Operator Name]`

  Shipping                            `Shipping & Delivery Policy \| [Store Name]`

  Returns                             `Returns & Refund Policy \| [Store Name]`
  -----------------------------------------------------------------------------------------------------

## 4.3 Open Graph and social cards

For each indexable page: - `og:title` - `og:description` - `og:type` -
`og:url` - `og:image` - `og:site_name` - Twitter/X card metadata

Product pages use actual product images; editorial pages use relevant
editorial imagery. Do not reuse one generic social image for every
product.

------------------------------------------------------------------------

# 5. AEO: answer-engine discoverability

AEO is not a separate magic ranking system. Build pages that answer real
questions clearly and are easy to retrieve, quote and verify.

## 5.1 Answer-first content format

For relevant informational pages: 1. Put a concise direct answer near
the top. 2. Define the subject in plain language. 3. Explain important
conditions and limitations. 4. Add steps where useful. 5. Cite credible
sources for scientific or health-related claims. 6. Include FAQs only
for genuinely distinct questions. 7. Link to the relevant product or
routine where it genuinely helps.

Example: "How do I use a retinal serum?" The answer must explain the
product's actual directions, frequency and warnings from verified
manufacturer guidance. Do not invent a generic routine and attribute it
to the product.

## 5.2 Question clusters

Research questions such as: - What is \[ingredient\]? - What does
\[ingredient\] do in skincare? - How do I use \[product\]? - When should
I apply \[product\]? - Can \[ingredient A\] be layered with \[ingredient
B\]? - Which product is suitable for \[skin type\]? - What is the
difference between \[product A\] and \[product B\]? - What size / price
/ ingredients does \[HYPHEN product\] have? - Where can I buy \[HYPHEN
product\]? - What is the return or delivery policy?

Answer only questions the page can accurately resolve.

## 5.3 Entity clarity

Use consistent, verifiable facts across homepage, About, Organization
schema, product pages, social profiles, Merchant Center and customer
support pages.

Clearly distinguish: - Brand owner. - Website operator. - Seller of
record. - Manufacturer. - Distributor or authorized retailer. -
Celebrity/founder/brand ambassador relationship.

Do not merge different legal or commercial entities into one
Organization record.

## 5.4 Content credibility

For science-related content: - Name author and reviewer where
appropriate. - State relevant qualifications accurately. - Link to
primary or authoritative sources. - Distinguish evidence from marketing
claims. - Include limitations and safety caveats. - Review content when
product formulas or guidance change. - Do not fabricate expert review or
credentials.

------------------------------------------------------------------------

# 6. GEO: generative engine visibility

GEO is treated as improving the chance that useful, accurate site
content can be discovered and cited by generative search and answer
systems. No tactic guarantees citations.

## 6.1 Core requirements

-   Make important content indexable and available in rendered HTML.
-   Keep product facts consistent between page content, JSON-LD and
    Merchant Center.
-   Use descriptive headings and explicit product/ingredient names.
-   Provide direct answers to specific questions.
-   Publish original explanations, comparisons and useful evidence.
-   Attribute claims to reliable sources.
-   Include clear authorship and reviewer information.
-   Make images and videos discoverable with descriptive surrounding
    text.
-   Add transcripts or captions to meaningful videos.
-   Maintain strong internal links and clear navigation.
-   Keep product price, stock, size and ingredients current.
-   Make operator/brand relationship unambiguous.

## 6.2 Useful content formats

Prioritize product specification pages, ingredient explainers, product
comparisons based on real differences, routine guides, skin concern
explainers, FAQs grounded in actual customer questions, product usage
videos with transcripts, and original visual guides.

## 6.3 What not to do

-   Do not create fake external mentions or citations.
-   Do not buy low-quality links or manufacture forum discussions.
-   Do not create pages solely to be quoted by AI.
-   Do not publish hundreds of AI-generated pages with no original
    value.
-   Do not add `llms.txt` or custom schema on the assumption that it
    guarantees AI citations.
-   Do not claim FAQ schema, Product schema or an AI file guarantees
    inclusion in AI Overviews or answer engines.
-   Do not over-optimize text into unnatural Q&A blocks.

Google's current guidance says AI search features use the same
foundational SEO principles; there are no additional technical
requirements or special schema required specifically for AI Overviews or
AI Mode. Treat AEO/GEO as content quality, entity clarity and
accessibility, not a loophole.

------------------------------------------------------------------------

# 7. Structured data and schema implementation

## 7.1 Engineering principle

Structured data must be generated from the same verified source of truth
as visible page content, price, stock, reviews and Merchant Center feed.

Use server-rendered JSON-LD in the initial HTML for product pages where
possible. Do not rely on client-only injection for critical product
information.

Use a centralized typed schema-generation layer. Do not scatter
handwritten JSON-LD across components.

Every schema property must be accurate, visible or supported by page
content, current, consistent with checkout and Merchant Center, and
valid for the page type.

## 7.2 Homepage / organization

Use the most specific accurate organization type. For a real online
store, evaluate `OnlineStore` as the subtype of `Organization`.

Recommended properties where accurate: - `@id` - `name` -
`alternateName` - `url` - `logo` - `image` - `description` - `sameAs` -
`email` - `telephone` - `address` if applicable - `contactPoint` -
`foundingDate` if verified - `founder` only if facts and permission are
verified - `parentOrganization` only if applicable -
`hasMerchantReturnPolicy` using the actual policy

Represent the website operator accurately. Do not claim that the
operator is HYPHEN's brand owner unless true.

## 7.3 WebSite

Add on the homepage: - `@type: WebSite` - `name` - `alternateName` if
appropriate - `url` - `publisher` referencing the correct Organization
entity

Use `SearchAction` only when site search is functional and its URL
template is correct.

## 7.4 Product and merchant listing markup

For individual purchasable product pages: - `Product` - `name` -
`description` - `image` - `sku` - `gtin` when valid - `mpn` when valid -
`brand` when the relationship is correct - `category` - `offers` -
`aggregateRating` only when valid genuine data exists - `review` only
when valid genuine review data exists

For each `Offer`, use: - `url` - `price` - `priceCurrency` (INR for INR
offers) - `availability` - `itemCondition` when applicable - `seller` -
`priceValidUntil` only if a real expiry exists - `shippingDetails` based
on actual shipping rules - `hasMerchantReturnPolicy` based on actual
return policy

Important: - Merchant listing markup is for pages where customers can
purchase the product directly. - Product rich results focus on a single
product or variants of that product, not a collection grid. - Product
data must match visible page data and checkout. - Model variants
according to Google's current variant guidance. - Never mark a product
in stock if Firestore inventory says otherwise. - Never publish false
sale prices or artificial price expiry dates. - Do not put a
collection's lowest price into every individual product's Offer.

## 7.5 Product variants

Where a product has genuine variants: - Model variant identity, SKU and
size correctly. - Use distinct variant URLs only when the application
genuinely supports them. - Ensure canonical handling is consistent. -
Evaluate `ProductGroup`, `hasVariant`, `variesBy` and `productGroupID`
according to Google's current product variant documentation. - Keep
variant image, price, availability and SKU synchronized.

## 7.6 Reviews and AggregateRating

Use only real first-party customer reviews that are actually displayed
and eligible under Google's policies.

-   Persist review source, reviewer display name or approved pseudonym,
    rating, review body, date, moderation state and verified-purchase
    status.
-   Calculate aggregate rating from eligible published reviews.
-   Exclude deleted, rejected, spam and duplicate reviews.
-   Keep displayed rating and JSON-LD calculation identical.
-   Do not use ratings imported from another site without permission and
    policy review.
-   Do not invent review count, rating or review text.
-   Do not mark up seller/organization self-serving reviews in
    prohibited contexts.
-   Do not expect stars merely because schema validates.

Product review markup must describe reviews of the product, not a
testimonial about the seller or website.

## 7.7 BreadcrumbList

Add to product, collection, concern, ingredient, routine and editorial
pages. Use the actual user-facing hierarchy, not a mechanically repeated
URL path. Include at least two `ListItem` entries where required.

## 7.8 Article / BlogPosting

For editorial pages: - `headline` - `description` - `image` - `author` -
`publisher` - `datePublished` - `dateModified` - `mainEntityOfPage`

Only include author credentials and reviewer details when real and
approved.

## 7.9 FAQPage

Use visible FAQs to improve user experience. Add FAQ structured data
only when the content genuinely meets the schema definition and Google's
current eligibility guidance. Do not promise FAQ rich results; Google
limits FAQ rich-result display.

## 7.10 Merchant policy and shipping data

Represent actual shipping destinations, shipping cost, handling/transit
estimates, free-shipping thresholds, return eligibility, return window,
return fees and refund conditions.

Use Organization-level merchant return policy where appropriate and
product-level overrides only where policies differ. Ensure policy pages
and structured data agree.

## 7.11 Schema QA

For every template: - Validate JSON syntax. - Validate Schema.org
types/properties. - Run Google Rich Results Test for supported Google
features. - Check Search Console enhancement reports. - Compare schema
values with visible content and Firestore. - Test sold-out, discounted,
variant and out-of-stock states. - Detect duplicate entities and
duplicate JSON-LD. - Log invalid markup and missing required properties.

A valid Schema.org graph does not guarantee a Google rich result.

------------------------------------------------------------------------

# 8. Google Merchant Center and shopping visibility

## 8.1 Product feed

Generate a scheduled feed from the canonical Firestore product
catalogue.

Attributes as applicable: - `id` - `title` - `description` - `link` -
`image_link` - `additional_image_link` - `availability` - `price` -
`sale_price` - `brand` - `gtin` - `mpn` - `identifier_exists` -
`condition` - `product_type` - `google_product_category` - `shipping` -
`item_group_id` - `size` - `color` - `sale_price_effective_date` only
for real offer periods

Rules: - Feed price equals landing-page price and checkout price. - Feed
availability equals actual sellable inventory. - Product title and image
represent the exact item/variant. - Use authorized, crawlable image
URLs. - Keep product URLs canonical and stable. - Exclude unpublished,
discontinued or unavailable products according to feed rules. - Use
accurate brand and GTIN data. - Do not invent GTINs or MPNs. - Diagnose
disapprovals and warnings. - Set India shipping, tax and currency
details correctly for the actual business.

## 8.2 Feed and page parity

Build automated checks comparing Firestore product, rendered PDP,
JSON-LD, Merchant feed, checkout price and inventory availability. Flag
mismatches before feed publication.

## 8.3 Merchant Center operations

Configure website verification and claim, business information, shipping
settings, return policy, tax configuration where required, product feed,
diagnostics monitoring, free listings eligibility and product issue
alerts.

Do not claim Merchant Center approval until the account and feed have
actually been reviewed.

------------------------------------------------------------------------

# 9. Technical SEO for Next.js + Firebase

## 9.1 Rendering

-   Use server rendering or static generation with controlled
    revalidation for indexable product, category and editorial content.
-   Ensure important content and Product JSON-LD exist in initial HTML.
-   Avoid blank shells that require client JavaScript before product
    content appears.
-   Keep product price and availability fresh.
-   Use stable cache invalidation when product, price or stock changes.
-   Use server-side metadata generation from canonical data.
-   Verify rendered output with URL Inspection and crawler tests.

## 9.2 Crawl and index controls

Implement: - `/robots.txt` - `/sitemap.xml` or sitemap index - Product
sitemap - Collection sitemap - Editorial sitemap - Image sitemap if
justified - Canonical tags - Correct status codes - Redirect map -
`noindex` for private/utility/duplicate pages where appropriate

Do not block product pages or important image assets unintentionally.

## 9.3 Sitemap rules

Only include canonical, indexable pages returning 200 with useful unique
content.

Exclude cart, checkout, account, wishlist, internal search results,
duplicate query parameters, noindex pages, redirect URLs, 404/410 URLs
and thin/empty filter pages.

Use accurate `lastmod` based on meaningful content changes, not every
deployment.

## 9.4 Facets, pagination and URL hygiene

-   Prevent crawl traps from arbitrary filter combinations.
-   Use consistent pagination URLs.
-   Ensure each paginated page can be discovered through crawlable
    links.
-   Keep canonical rules consistent.
-   Do not canonicalize distinct, valuable pages to unrelated URLs.
-   Do not index sort order and tracking parameter variants.
-   Keep product pages reachable through category and internal links.

## 9.5 Core Web Vitals and performance

Measure real-user performance, not only Lighthouse lab scores.

Targets: - LCP: 2.5 seconds or less at the 75th percentile. - INP: 200
milliseconds or less at the 75th percentile. - CLS: 0.1 or less at the
75th percentile.

Implementation: - Optimize hero and product images. - Use responsive
image variants. - Preload only the true LCP image. - Lazy-load
below-the-fold images. - Avoid excessive GSAP/Three.js work on mobile. -
Reserve image/video dimensions. - Reduce JavaScript shipped to product
pages. - Avoid layout shifts from fonts and product cards. - Monitor
third-party scripts. - Keep checkout interaction fast.

## 9.6 Image and video search

-   Use original authorized product/campaign assets.
-   Descriptive file names.
-   Accurate alt text.
-   Image dimensions and compression.
-   Relevant text adjacent to images.
-   Video titles, descriptions and captions.
-   Transcripts for useful spoken content.
-   Video poster images.
-   Structured video metadata only when the page meets the relevant
    requirements.

## 9.7 Internal linking

Create deliberate paths:

Homepage → category → product\
Homepage → bestseller → product\
Concern → ingredient → product\
Ingredient → routine → product\
Editorial → ingredient/concern → relevant product\
Product → related product / routine / relevant guide

Use descriptive anchors such as exact product name or category. Avoid
repeating the same exact-match anchor unnaturally.

------------------------------------------------------------------------

# 10. Content calendar and topical authority

## 10.1 First 30 days

Prioritize: - Homepage and brand identity. - Shop-all. - Bestsellers. -
All verified product pages. - Core category pages. - About / operator
transparency. - Shipping, returns, contact and FAQ. - Ingredient and
concern pages only for the actual catalogue.

## 10.2 Days 31--60

Publish a small, high-quality set of product usage guides, ingredient
explainers, routine guides, product comparisons, genuine
customer-question answers and original product imagery/video explainers.

Choose topics from actual Search Console queries, keyword research and
support questions.

## 10.3 Days 61--90

-   Expand successful clusters.
-   Improve pages with impressions but weak CTR.
-   Improve pages ranking around positions 5--20 where real content gaps
    exist.
-   Add concern/ingredient pages only when evidence supports demand and
    product relevance.
-   Build legitimate PR and brand citations.
-   Improve genuine review and UGC collection.
-   Strengthen internal links to pages already attracting relevant
    impressions.

## 10.4 External authority and digital PR

Earn legitimate mentions through authorized brand/retailer listings,
relevant beauty and skincare publications, expert interviews, original
research, creator collaborations with disclosure, genuine product
testing/editorial coverage and relevant industry directories with real
editorial standards.

Do not buy bulk backlinks, use private blog networks, create fake
profiles or publish fabricated press releases.

------------------------------------------------------------------------

# 11. Measurement and reporting

## 11.1 Required integrations

-   Google Search Console.
-   Google Analytics 4.
-   Google Merchant Center.
-   Bing Webmaster Tools.
-   Consent-aware analytics where required.
-   Server-side commerce event tracking.
-   Search Console URL Inspection workflow.

## 11.2 Events

Track: - `view_item_list` - `select_item` - `view_item` -
`add_to_cart` - `remove_from_cart` - `view_cart` - `begin_checkout` -
`add_shipping_info` - `add_payment_info` - `purchase` - `search` -
`view_promotion` - `select_promotion`

Use correct item IDs, product names, variants, price, quantity and
currency. Prevent duplicate purchase events.

## 11.3 SEO dashboard

Report weekly and monthly: - Indexed pages. - Valid canonical pages. -
Branded clicks and impressions. - Branded query clusters. - Kriti
Sanon-related query performance where appropriate. - Product-specific
clicks and impressions. - Non-branded long-tail performance. - CTR by
page/query. - Average position by cluster. - Organic product views. -
Organic add-to-cart. - Organic checkout starts. - Organic purchases and
revenue. - Merchant Center approvals/disapprovals. - Product rich-result
validity. - Core Web Vitals. - Crawl errors and 404s. - Pages with
impressions but no clicks. - Pages with clicks but poor conversion.

Segment branded vs non-branded traffic. Do not report total organic
traffic alone.

## 11.4 Decision rules

-   High impressions + low CTR: inspect title, snippet, SERP intent and
    competing result formats.
-   Low impressions + indexed: check query fit, content depth, internal
    links and authority.
-   Good traffic + low conversion: inspect price, product fit, trust,
    page UX and checkout.
-   Product rich-result errors: fix source data and schema, not just
    JSON syntax.
-   Merchant disapproval: resolve feed/landing-page mismatch and policy
    issue.
-   Ranking drop: inspect technical changes, intent changes, SERP
    changes and competitors before rewriting everything.

------------------------------------------------------------------------

# 12. Implementation architecture for the agent

## 12.1 Single source of truth

Use Firestore as the canonical commerce data source, but create a typed
SEO projection for rendering.

Conceptual contract:

``` ts
type SEOFields = {
  title: string;
  description: string;
  canonicalPath: string;
  indexable: boolean;
  robots?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  primaryKeyword?: string;
  keywordClusterIds?: string[];
  lastReviewedAt?: string;
};

type ProductSEO = {
  productId: string;
  slug: string;
  seo: SEOFields;
  productSchemaEnabled: boolean;
  merchantFeedEnabled: boolean;
  verifiedDataStatus: "verified" | "needs_review" | "unverified";
  sourceReferences: string[];
};
```

This is a conceptual contract. Adapt it to the current database and
codebase; do not duplicate fields already represented elsewhere.

## 12.2 Central metadata layer

Create reusable functions: - `buildPageMetadata()` -
`buildProductMetadata()` - `buildCollectionMetadata()` -
`buildArticleMetadata()` - `buildCanonicalUrl()` -
`buildOpenGraphMetadata()`

All values must come from approved page data.

## 12.3 Central schema layer

Create reusable typed builders: - `buildOrganizationSchema()` -
`buildWebsiteSchema()` - `buildBreadcrumbSchema()` -
`buildProductSchema()` - `buildProductGroupSchema()` -
`buildArticleSchema()` - `buildMerchantPolicySchema()`

Avoid duplicate `@id` values and conflicting Organization records.

## 12.4 Automated SEO validation

Build a script that crawls local production routes and checks: - HTTP
status. - Title presence and duplication. - Meta description presence
and duplication. - H1 presence. - Canonical URL. - Robots directives. -
Open Graph metadata. - Product JSON-LD. - Breadcrumb JSON-LD. - Broken
internal links. - Missing image alt text. - Noindex/sitemap conflicts. -
Duplicate product slugs. - Product/price/availability parity. - Merchant
feed parity.

Generate: - `docs/SEO_IMPLEMENTATION_AUDIT.md` -
`reports/keyword-map.csv` - `reports/page-metadata-audit.csv` -
`reports/schema-validation.json` - `reports/merchant-feed-audit.csv` -
`reports/internal-link-audit.csv`

Do not mark an item complete unless it has been tested.

------------------------------------------------------------------------

# 13. Acceptance criteria

The task is complete only when:

1.  Every indexable route has a documented keyword cluster and search
    intent.
2.  Homepage targets the correct branded entity and store relationship.
3.  Product pages target exact verified branded product queries.
4.  Category pages target their own distinct category intent.
5.  Concern, ingredient and routine pages provide original value.
6.  About page accurately explains the operator and brand relationship.
7.  Kriti Sanon references are approved, accurate and contextually
    relevant.
8.  Metadata is unique and generated from real page data.
9.  Canonicals, robots and sitemaps are correct.
10. Product/merchant listing schema is present on eligible PDPs.
11. Reviews and AggregateRating use genuine eligible data only.
12. Shipping and return markup match actual policies.
13. Merchant Center feed matches product pages and checkout.
14. Product pages are server-rendered and crawlable.
15. No fake products, prices, ratings, stock or claims exist.
16. Internal links expose all important pages.
17. Core Web Vitals are measured and performance issues addressed.
18. Search Console, Analytics and Merchant Center are configured or
    listed as credential-dependent.
19. Automated validation reports are generated.
20. The agent provides evidence: tested URLs, build output, validation
    results and unresolved blockers.

------------------------------------------------------------------------

# 14. Explicit instructions to the implementation agent

This is an implementation specification, not a strategy-only report.
Work inside the existing Next.js + Firebase project.

Execution order: 1. Audit existing routes, Firestore data, metadata,
schema and analytics. 2. Confirm brand/domain authorization and seller
identity. 3. Export and validate the real product catalogue. 4. Build
the keyword map from actual research; do not invent search volumes. 5.
Assign one primary keyword cluster to each valuable URL. 6. Implement
page-specific content and metadata. 7. Implement server-rendered
structured data. 8. Implement Merchant Center feed and parity checks. 9.
Implement sitemap, robots, canonicals and redirects. 10. Implement
internal linking. 11. Implement AEO/GEO content improvements. 12.
Configure measurement. 13. Run automated audits and fix failures. 14.
Produce final evidence and blockers report.

Do not: - Promise a #1 ranking. - Keyword-stuff titles, headings or
copy. - Create doorway pages or hundreds of near-duplicate SEO pages. -
Copy competitor text and lightly rewrite it. - Fabricate search volume,
backlinks, reviews or product claims. - Add schema properties
unsupported by visible content. - Claim official status or celebrity
endorsement without authorization. - Publish AI-generated science
content without expert review. - Mark the project complete while
external credentials or approvals remain unresolved.

Make reversible engineering decisions independently. Ask for approval
only for legal/brand authorization, payment/business policy,
irreversible data changes or credentials.

**Final objective:** Build a technically excellent, branded-first
organic search foundation for HYPHEN on `shophyphen.in`, with accurate
product SEO, merchant listing eligibility, trustworthy AEO/GEO content
and measurable revenue outcomes. Prioritize relevant branded demand and
exact product intent first; expand into generic skincare searches as
authority and evidence justify it.

------------------------------------------------------------------------

# 15. Official reference documentation

The implementation agent must re-check current documentation before
shipping:

1.  Google Search Central --- SEO Starter Guide\
    https://developers.google.com/search/docs/fundamentals/seo-starter-guide

2.  Google Search Central --- AI Features and Your Website\
    https://developers.google.com/search/docs/appearance/ai-features

3.  Google Search Central --- Guide to Optimizing for Generative AI
    Features\
    https://developers.google.com/search/docs/fundamentals/ai-optimization-guide

4.  Google Search Central --- Ecommerce SEO\
    https://developers.google.com/search/docs/specialty/ecommerce

5.  Google Search Central --- Ecommerce Site Structure\
    https://developers.google.com/search/docs/specialty/ecommerce/help-google-understand-your-ecommerce-site-structure

6.  Google Search Central --- Ecommerce URL Structure\
    https://developers.google.com/search/docs/specialty/ecommerce/designing-a-url-structure-for-ecommerce-sites

7.  Google Search Central --- Product Structured Data\
    https://developers.google.com/search/docs/appearance/structured-data/product

8.  Google Search Central --- Merchant Listing Structured Data\
    https://developers.google.com/search/docs/appearance/structured-data/merchant-listing

9.  Google Search Central --- Product Snippet Structured Data\
    https://developers.google.com/search/docs/appearance/structured-data/product-snippet

10. Google Search Central --- Review Snippet Structured Data\
    https://developers.google.com/search/docs/appearance/structured-data/review-snippet

11. Google Search Central --- Organization Structured Data\
    https://developers.google.com/search/docs/appearance/structured-data/organization

12. Google Search Central --- Breadcrumb Structured Data\
    https://developers.google.com/search/docs/appearance/structured-data/breadcrumb

13. Google Search Central --- Merchant Return Policy Structured Data\
    https://developers.google.com/search/docs/appearance/structured-data/return-policy

14. Google Search Central --- Spam Policies\
    https://developers.google.com/search/docs/essentials/spam-policies

15. Google Search Central --- Generative AI Content Guidance\
    https://developers.google.com/search/docs/fundamentals/using-gen-ai-content

**Documentation note:** Search features, schema eligibility and Merchant
Center requirements change. Revalidate current Google documentation and
account diagnostics before production release.
