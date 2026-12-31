import type { Metadata } from "next";
import Link from "next/link";
import {
  Building2,
  Clock,
  Mail,
  MessageCircle,
  Phone,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { ContactSupportClient } from "@/components/contact/ContactSupportClient";
import { buildBreadcrumbSchema } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact HYPHEN | Skincare Support, FAQs & Customer Care",
  description:
    "Get in touch with HYPHEN Customer Care (Kreative Beauty Pvt. Ltd.): email care@shophyphen.in, WhatsApp +91 9004082257, order support, and grievance redressal.",
  canonicalPath: "/contact",
});

export default function ContactPage() {
  return (
    <div className="bg-[var(--color-bg-primary)] py-12 lg:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            buildBreadcrumbSchema([
              { name: "Home", path: "/" },
              { name: "Contact Us", path: "/contact" },
            ])
          ),
        }}
      />
      <div className="container-editorial space-y-10">
        {/* Hero Header */}
        <div className="rounded-3xl border border-[#DCE8F6] bg-gradient-to-br from-[#EAF2FB] via-[#F5F9FF] to-[#FFFDF8] p-7 shadow-[var(--shadow-soft)] sm:p-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-accent-lime)] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#121212]">
            <Sparkles className="h-3.5 w-3.5" /> Skincare Support &amp; Customer Care
          </span>
          <h1 className="mt-4 font-display text-[var(--text-h1)] font-semibold text-[#121212]">
            Contact Us
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--color-ink-secondary)] sm:text-base">
            Get in touch with us at HYPHEN. Whether you need order-related help, collaboration &amp; media support, or grievance assistance, our Mumbai team is ready to assist.
          </p>

          {/* Direct Action Cards matching letshyphen.com/pages/contact-us */}
          <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2">
            <a
              href="https://wa.me/+919004082257"
              target="_blank"
              rel="noreferrer"
              className="group flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#121212]/10 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#121212] sm:flex-nowrap"
            >
              <div className="flex min-w-0 flex-1 items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-accent-lime)] text-[#121212]">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]">
                    For order-related help
                  </p>
                  <p className="mt-0.5 font-display text-base font-semibold text-[#121212] sm:text-lg">
                    Whatsapp Us
                  </p>
                  <p className="text-xs text-[var(--color-ink-secondary)]">
                    +91 9004082257
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-[#121212] px-4 py-2 text-xs font-semibold text-white transition-colors group-hover:bg-[var(--color-accent-cobalt)]">
                Chat Now
              </span>
            </a>

            <a
              href="mailto:care@letshyphen.com"
              className="group flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#121212]/10 bg-white p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#121212] sm:flex-nowrap"
            >
              <div className="flex min-w-0 flex-1 items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EAF2FB] text-[var(--color-accent-cobalt)]">
                  <Mail className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]">
                    For Collaborations, Media Opportunities, or more
                  </p>
                  <p className="mt-0.5 break-all font-display text-base font-semibold text-[#121212] sm:break-normal sm:text-lg">
                    care@letshyphen.com
                  </p>
                  <p className="text-xs text-[var(--color-ink-secondary)]">
                    Reach out to us directly via email
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-full border border-[#121212] px-4 py-2 text-xs font-semibold text-[#121212] transition-colors group-hover:bg-[#121212] group-hover:text-white">
                Email Us
              </span>
            </a>
          </div>
        </div>

        {/* Main 2-Column Composition */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Verified Addresses, Grievance Officer, CIN */}
          <aside className="space-y-5 lg:col-span-5">
            <div className="rounded-3xl border border-[var(--color-border-subtle)] bg-white p-6 shadow-[var(--shadow-soft)] sm:p-7">
              <div className="flex items-center gap-2.5">
                <Building2 className="h-5 w-5 text-[var(--color-accent-cobalt)]" />
                <h2 className="font-display text-lg font-semibold text-[#121212]">
                  Corporate &amp; Registered Details
                </h2>
              </div>

              <div className="mt-5 space-y-5 text-sm">
                <div className="rounded-2xl bg-[var(--color-bg-well)] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]">
                    Registered Address
                  </p>
                  <p className="mt-1.5 leading-relaxed text-[#121212]">
                    No. A-304, Boomerang Building, Chandivali Farm Road, Chandivali, Mumbai- 400072, Maharashtra
                  </p>
                </div>

                <div className="rounded-2xl bg-[var(--color-bg-well)] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]">
                    Corporate Address
                  </p>
                  <p className="mt-1.5 leading-relaxed text-[#121212]">
                    A1/304, Kanakia BOOMERANG, Chandivali, Powai, Mumbai, Maharashtra, 400072
                  </p>
                </div>

                <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-[#FFFDF8] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]">
                    Corporate Identification Number (CIN)
                  </p>
                  <p className="mt-1 font-mono text-sm font-semibold text-[#121212]">
                    U24299MH2022PTC471250
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-ink-secondary)]">
                    Kreative Beauty Private Limited
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-[var(--color-border-subtle)] bg-white p-6 shadow-[var(--shadow-soft)] sm:p-7">
              <div className="flex items-center gap-2.5">
                <ShieldAlert className="h-5 w-5 text-[var(--color-accent-cobalt)]" />
                <h2 className="font-display text-lg font-semibold text-[#121212]">
                  Grievances &amp; Redressal
                </h2>
              </div>
              <dl className="mt-4 space-y-3 text-sm">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]">
                    Grievance Officer Name
                  </dt>
                  <dd className="mt-0.5 font-semibold text-[#121212]">
                    Mohit Jain
                  </dd>
                </div>
                <div className="flex items-center gap-2 text-[#121212]">
                  <Mail className="h-4 w-4 text-[var(--color-ink-muted)]" />
                  <a href="mailto:care@letshyphen.com" className="font-medium underline">
                    care@letshyphen.com
                  </a>
                </div>
                <div className="flex items-center gap-2 text-[#121212]">
                  <Phone className="h-4 w-4 text-[var(--color-ink-muted)]" />
                  <a href="tel:+919004082257" className="font-medium">
                    +91 9004082257
                  </a>
                </div>
                <div className="flex items-center gap-2 text-xs text-[var(--color-ink-secondary)]">
                  <Clock className="h-4 w-4 text-[var(--color-ink-muted)]" />
                  <span>Monday – Saturday, 9:30 AM – 6:30 PM IST (Cancellations: 7262007070)</span>
                </div>
              </dl>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--color-border-subtle)] pt-4 text-xs font-semibold">
                <Link
                  href="/policies/privacy-policy"
                  className="rounded-full bg-[var(--color-bg-well)] px-3.5 py-1.5 text-[#121212] hover:bg-[var(--color-accent-lime)]"
                >
                  Privacy Policy
                </Link>
                <Link
                  href="/policies/terms-conditions"
                  className="rounded-full bg-[var(--color-bg-well)] px-3.5 py-1.5 text-[#121212] hover:bg-[var(--color-accent-lime)]"
                >
                  Terms &amp; Conditions
                </Link>
                <Link
                  href="/orders"
                  className="rounded-full bg-[var(--color-bg-well)] px-3.5 py-1.5 text-[#121212] hover:bg-[var(--color-accent-lime)]"
                >
                  Track Order
                </Link>
              </div>
            </div>
          </aside>

          {/* Right: Interactive Form & FAQs */}
          <div className="lg:col-span-7">
            <ContactSupportClient />
          </div>
        </div>
      </div>
    </div>
  );
}
