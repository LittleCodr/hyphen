# 00 — Executive Summary

## Project Overview
A custom, production-grade, science-backed skincare e-commerce platform built with **Next.js App Router, React, TypeScript, Tailwind CSS, GSAP 3 + ScrollTrigger, Lenis, Three.js / React Three Fiber, and Firebase (Auth, Firestore, Storage, Admin SDK)**.

## Core Architectural Pillars
1. **Zero Prebuilt Commerce Platforms**: Custom domain models, cart engine, checkout state machine, inventory reservation, coupon engine, and admin console.
2. **Server-Authoritative Commerce**: All prices, discounts, tax calculations (INR in paise), inventory reservations, order transitions, and payment verifications happen exclusively on trusted server endpoints.
3. **Editorial & Motion-First Storefront**: Inspired by `letshyphen.com` — clean `#FFFFFF` / `#F3F3F3` surfaces, `#121212` ink, `#7C8D97` slate accent, `Lexend Exa` display headings, `Poppins` body copy, GSAP scroll-linked storytelling, and a lazy-loaded 3D interactive serum/cream packaging showcase.
4. **Growth & SEO Infrastructure**: Server-rendered product/collection/ingredient/concern pages, dynamic metadata, canonical URLs, XML sitemaps, JSON-LD (`Organization`, `WebSite`, `BreadcrumbList`, `Product`, `Offer`, `Article`, `AggregateRating`), and a live Google Merchant Center feed at `/api/feeds/google-shopping`.
5. **Governance & Compliance**: Original local visual assets (no hotlinked third-party media), genuine-only reviews, default-deny Firestore security rules, and documented authorization gates before production deployment.
