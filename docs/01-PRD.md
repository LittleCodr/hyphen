# 01 — Product Requirements Document (PRD)

## 1. Product Vision
Create a clinical, editorial skincare commerce platform that helps customers discover products by **category, active ingredient, skin concern, skin type, and routine**, understand exact formulations and usage, and complete frictionless purchases in INR.

## 2. Target Audience
- Skincare shoppers in India seeking ingredient-transparent, dermatologist-inspired formulations (serums, sunscreens, cleansers, moisturizers, lip balms, masks, body care, and curated routine bundles).
- Repeat customers managing saved addresses, order history, and wishlists.
- Store operators managing catalogue, inventory, orders, coupons, CMS sections, SEO, and Google Merchant Center feeds via `/admin`.

## 3. Core Functional Scope
- **Storefront**: Homepage, Announcement Bar, Mega Menu, Mobile Drawer, Search Overlay, Shop/PLP with structured filtering & sorting, Collections, Product Detail Pages (gallery, 3D viewer, variants, pincode check, ingredients, usage, FAQs, verified reviews, related/routine/recently-viewed), Ingredient Guides, Skin Concern Guides, Routine Guides, Editorial/Skin School, About, Contact, Policy pages.
- **Cart & Checkout**: Persistent guest + authenticated cart with login merge, variant-aware items, coupon validation, shipping & GST calculation, Razorpay-compatible checkout, server-verified payment signature & idempotent webhooks, order confirmation & tracking.
- **Customer Account**: Firebase Auth (Email/Password, Google Sign-In), profile, saved addresses, order history, wishlist, account deletion request.
- **Admin Console (`/admin`)**: Role-protected dashboard, Products & Variants CRUD, Collections, Inventory & Low-Stock alerts, Orders & Status Transitions, Coupons, Reviews moderation, Homepage CMS, SEO & Redirects, Merchant Feed diagnostics, Audit Logs.
