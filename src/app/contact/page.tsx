import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact & Customer Support",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="container-editorial py-14 lg:py-20">
      <div className="mx-auto max-w-2xl border border-[var(--color-border-subtle)] bg-white p-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-slate-dark)]">
          Customer Care
        </p>
        <h1 className="mt-2 font-display text-3xl font-medium text-[#121212]">
          Contact Support
        </h1>
        <p className="mt-3 text-sm text-[var(--color-ink-secondary)]">
          Need help with an order, shipment tracking, or choosing a routine? Reach our care team Monday–Saturday, 10:00 AM – 6:30 PM IST.
        </p>
        <div className="mt-6 space-y-3 border-t border-[var(--color-border-subtle)] pt-6 text-sm">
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
