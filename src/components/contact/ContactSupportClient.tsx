"use client";

import { useState } from "react";
import { CheckCircle2, ChevronDown, Send } from "lucide-react";
import { logContactMessageToFirestore } from "@/lib/firebase/firestore-sync";
import { notifyContactFormClient } from "@/lib/notifications/client";

const SUPPORT_FAQS = [
  {
    q: "How can I cancel my HYPHEN order?",
    a: "You may cancel your order before dispatch or within 1 hour of placing it (whichever comes first) by contacting us at 7262007070 or care@letshyphen.com. Partial cancellations of individual items are not permitted once an order is placed.",
  },
  {
    q: "When will I receive my order and refund?",
    a: "Standard deliveries typically arrive within 5 to 7 working days across India. For prepaid cancellations within the eligible 1-hour window, refunds are initiated within 24–48 business hours once processed.",
  },
  {
    q: "What if I receive a damaged, wrong, or incomplete order?",
    a: "Please report damaged, wrong, or incomplete orders within 48 hours of delivery with an unboxing video to receive a prompt replacement or refund.",
  },
  {
    q: "How do I update my personal account information?",
    a: "You can update your profile directly in your Account settings or reach out to Customer Care at +91 9004082257 or care@letshyphen.com.",
  },
];

export function ContactSupportClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [orderId, setOrderId] = useState("");
  const [topic, setTopic] = useState("Order & Shipping Support");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState<number>(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
    void Promise.allSettled([
      notifyContactFormClient({
        name: name.trim(),
        email: email.trim(),
        subject: topic,
        orderId: orderId.trim() || undefined,
        message: message.trim(),
      }),
      logContactMessageToFirestore({
        name: name.trim(),
        email: email.trim(),
        subject: topic,
        orderId: orderId.trim() || undefined,
        message: message.trim(),
      }),
    ]);
  };

  return (
    <div className="space-y-8">
      {/* Interactive Inquiry Composer */}
      <div className="rounded-3xl border border-[var(--color-border-subtle)] bg-white p-6 shadow-[var(--shadow-soft)] sm:p-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-cobalt)]">
          Send a Message
        </p>
        <h2 className="mt-1.5 font-display text-2xl font-semibold text-[#121212]">
          Skincare &amp; Order Support Form
        </h2>
        <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
          Need help with an order, collaboration inquiry, or choosing the right routine? Fill in the form or write to{" "}
          <a
            href="mailto:care@letshyphen.com"
            className="font-semibold text-[#121212] underline hover:text-[var(--color-accent-cobalt)]"
          >
            care@letshyphen.com
          </a>
          .
        </p>

        {submitted ? (
          <div className="mt-6 rounded-2xl border border-[var(--color-accent-lime)] bg-[var(--color-bg-well)] p-6">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#15803d]" />
              <div>
                <h3 className="font-display text-base font-semibold text-[#121212]">
                  Inquiry Prepared for HYPHEN Care
                </h3>
                <p className="mt-1 text-sm text-[var(--color-ink-secondary)]">
                  Thanks, {name}. For immediate WhatsApp assistance on order queries, message{" "}
                  <a
                    href={`https://wa.me/+919004082257?text=${encodeURIComponent(
                      `Hi HYPHEN Team, I am ${name} (${email})${
                        orderId ? `, Order: ${orderId}` : ""
                      } — ${topic}: ${message}`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-[var(--color-accent-cobalt)] underline"
                  >
                    +91 9004082257 on WhatsApp
                  </a>{" "}
                  or email us via your mail client.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <a
                    href={`mailto:care@letshyphen.com?subject=${encodeURIComponent(
                      `[HYPHEN Care] ${topic}${orderId ? ` - ${orderId}` : ""}`
                    )}&body=${encodeURIComponent(
                      `Name: ${name}\nEmail: ${email}\nOrder ID: ${orderId || "N/A"}\n\n${message}`
                    )}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#121212] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[var(--color-accent-cobalt)]"
                  >
                    Open in Email App
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setMessage("");
                    }}
                    className="rounded-full border border-[#121212] px-5 py-2.5 text-xs font-semibold text-[#121212] hover:bg-black/5"
                  >
                    Send Another Query
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#121212]">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg-primary)] px-4 py-3 text-sm text-[#121212] outline-none focus:border-[#121212]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#121212]">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg-primary)] px-4 py-3 text-sm text-[#121212] outline-none focus:border-[#121212]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#121212]">
                Inquiry Type
              </label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg-primary)] px-4 py-3 text-sm text-[#121212] outline-none focus:border-[#121212]"
              >
                <option>Order &amp; Shipping Support</option>
                <option>Skincare Routine Guidance</option>
                <option>Cancellations &amp; Refunds</option>
                <option>Collaborations &amp; Media</option>
                <option>Grievance &amp; Privacy</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#121212]">
                Order Number (Optional)
              </label>
              <input
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                placeholder="e.g. HYP-1024"
                className="w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg-primary)] px-4 py-3 text-sm text-[#121212] outline-none focus:border-[#121212]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-[#121212]">
                Message *
              </label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us how we can help..."
                className="w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg-primary)] px-4 py-3 text-sm text-[#121212] outline-none focus:border-[#121212]"
              />
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--color-accent-lime)] px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-[#121212] transition-colors hover:bg-[var(--color-accent-lime-hover)]"
              >
                <Send className="h-3.5 w-3.5" /> Submit Inquiry
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Customer Care FAQs */}
      <div className="rounded-3xl border border-[var(--color-border-subtle)] bg-white p-6 shadow-[var(--shadow-soft)] sm:p-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-cobalt)]">
          Quick Answers
        </p>
        <h2 className="mt-1.5 font-display text-2xl font-semibold text-[#121212]">
          Customer Care FAQs
        </h2>
        <div className="mt-5 divide-y divide-[var(--color-border-subtle)]">
          {SUPPORT_FAQS.map((item, idx) => {
            const open = openFaq === idx;
            return (
              <div key={item.q} className="py-3.5">
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? -1 : idx)}
                  className="flex w-full items-center justify-between gap-4 text-left text-sm font-semibold text-[#121212]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 transition-transform ${
                      open ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {open && (
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--color-ink-secondary)]">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
