import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact & Customer Support",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="container-editorial py-14 lg:py-20">
      <div className="mx-auto max-w-2xl rounded-3xl border border-[var(--color-border-subtle)] bg-white p-8 shadow-[var(--shadow-soft)]">
        <span className="inline-block rounded-full bg-[var(--color-bg-clinical)] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-accent-cobalt)]">
          Customer Care
        </span>
        <h1 className="mt-3 font-display text-3xl font-semibold text-[#121212]">
          Contact Support
        </h1>
        <p className="mt-3 text-sm text-[var(--color-ink-secondary)]">
          Need help with an order, shipment tracking, or choosing a routine? Reach our care team Monday–Saturday, 10:00 AM – 6:30 PM IST.
        </p>
        <div className="mt-6 space-y-3 rounded-2xl bg-[var(--color-bg-well)] p-5 text-sm">
          <p>
            <strong>Email:</strong> support@shophyphen.in
          </p>
          <p>
            <strong>Order Queries:</strong> Include your Order Number (e.g. HYP-...) for faster resolution.
          </p>
        </div>
      </div>
    </div>
  );
}
