"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Check, Loader2, Sparkles, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/components/ui/ToastProvider";
import { trackEvent } from "@/lib/analytics/events";
import { logPromoEmail } from "@/lib/firebase/firestore-sync";
import { getOrCreateVisitorId } from "@/lib/notifications/client";

const POPUP_STORAGE_KEY = "hyphen_welcome_popup_v1";
const CHECKOUT_DRAFT_KEY = "hyphen_checkout_data_v1";
const ORDERS_STORAGE_KEY = "hyphen_orders_v1";
const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;

const SKIN_GOALS = [
  "Sunscreens & SPF",
  "Barrier & Ceramides",
  "Glow Serums",
  "Peptide Lip Care",
] as const;

export function WelcomePrivilegePopup() {
  const pathname = usePathname() || "/";
  const { items, applyCoupon } = useCart();
  const { toast } = useToast();

  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [skinGoal, setSkinGoal] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [converted, setConverted] = useState(false);

  const triggeredRef = useRef(false);

  const isSuppressedRoute =
    pathname.startsWith("/checkout") || pathname.startsWith("/admin");

  useEffect(() => {
    if (isSuppressedRoute || triggeredRef.current) return;

    try {
      const savedOrdersRaw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
      if (savedOrdersRaw) {
        const parsedOrders = JSON.parse(savedOrdersRaw) as unknown;
        if (Array.isArray(parsedOrders) && parsedOrders.length > 0) return;
      }

      const raw = window.localStorage.getItem(POPUP_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          subscribed?: boolean;
          dismissedAt?: number;
        };
        if (parsed.subscribed) return;
        if (
          parsed.dismissedAt &&
          Date.now() - parsed.dismissedAt < FOURTEEN_DAYS_MS
        ) {
          return;
        }
      }
    } catch {
      // Ignore storage read errors
    }

    const showPopup = (trigger: "timer_30s" | "exit_intent") => {
      if (triggeredRef.current) return;
      triggeredRef.current = true;
      setOpen(true);
      trackEvent("popup_shown", { trigger, page_path: pathname });
    };

    const timer = window.setTimeout(() => showPopup("timer_30s"), 30000);

    const onMouseLeave = (e: MouseEvent) => {
      if (window.innerWidth >= 1024 && e.clientY <= 12) {
        showPopup("exit_intent");
      }
    };
    const onMouseOut = (e: MouseEvent) => {
      if (window.innerWidth >= 1024 && !e.relatedTarget && e.clientY <= 12) {
        showPopup("exit_intent");
      }
    };

    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("mouseout", onMouseOut);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("mouseout", onMouseOut);
    };
  }, [isSuppressedRoute, pathname]);

  const handleClose = useCallback(
    (
      reason: "close_button" | "backdrop" | "escape" | "after_convert" = "close_button"
    ) => {
      setOpen(false);
      if (!converted) {
        try {
          window.localStorage.setItem(
            POPUP_STORAGE_KEY,
            JSON.stringify({ dismissedAt: Date.now() })
          );
        } catch {
          // Ignore storage errors
        }
        trackEvent("popup_dismissed", { reason, page_path: pathname });
      }
    },
    [converted, pathname]
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose("escape");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, handleClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/welcome-popup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: cleanEmail,
          skinGoal: skinGoal || undefined,
          page: pathname,
          visitorId: getOrCreateVisitorId(),
          userAgentSummary: `${window.innerWidth}x${window.innerHeight}`,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || "Unable to unlock WELCOME10 right now.");
        return;
      }

      void logPromoEmail(cleanEmail, "welcome-popup");

      try {
        window.localStorage.setItem(
          POPUP_STORAGE_KEY,
          JSON.stringify({ subscribed: true, email: cleanEmail })
        );

        const rawDraft = window.localStorage.getItem(CHECKOUT_DRAFT_KEY);
        const draft = (rawDraft ? JSON.parse(rawDraft) : {}) as {
          form?: Record<string, string>;
          hasGst?: boolean;
          gstDetails?: Record<string, string>;
          couponCode?: string;
        };
        draft.couponCode = "WELCOME10";
        draft.form = {
          ...(draft.form || {}),
          email: draft.form?.email || cleanEmail,
        };
        window.localStorage.setItem(CHECKOUT_DRAFT_KEY, JSON.stringify(draft));

        if (navigator.clipboard) {
          void navigator.clipboard.writeText("WELCOME10");
        }
      } catch {
        // Ignore storage/clipboard errors
      }

      if (items.length > 0) {
        void applyCoupon("WELCOME10", cleanEmail);
      }

      setConverted(true);
      toast(
        "WELCOME10 copied — 10% Off + Free Pan-India Delivery ready for checkout",
        "success"
      );
      trackEvent("popup_converted", {
        coupon: "WELCOME10",
        skin_goal: skinGoal || "unspecified",
        page_path: pathname,
      });
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!open || isSuppressedRoute) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="hyphen-welcome-popup-title"
      className="fixed inset-0 z-[75] flex items-center justify-center bg-[#121212]/55 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose("backdrop");
      }}
    >
      <div className="relative max-h-[calc(100dvh-2rem)] w-full max-w-[430px] overflow-y-auto rounded-3xl border border-[#121212]/15 bg-[#FFFDF8] shadow-2xl">
        {/* Top Signature HYPHEN Lime-to-Espresso Accent */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#121212] via-[#D8F151] to-[#121212]" />

        {/* Accessible Close Button */}
        <button
          type="button"
          onClick={() => handleClose("close_button")}
          aria-label="Close welcome privilege modal"
          className="absolute right-3.5 top-3.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#121212]/15 bg-[#F6F3EC] text-[#121212] transition hover:border-[#121212] hover:bg-white"
        >
          <X className="h-4 w-4" strokeWidth={1.8} />
        </button>

        <div className="p-6 sm:p-7">
          {!converted ? (
            <>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFCCB] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#121212]">
                <Sparkles className="h-3.5 w-3.5 text-[#15803d]" />
                <span>HYPHEN SKINCARE · WELCOME PRIVILEGE</span>
              </div>

              <h2
                id="hyphen-welcome-popup-title"
                className="mt-3 pr-7 font-display text-xl font-semibold leading-snug text-[#121212] sm:text-2xl"
              >
                Unlock 10% Off + Free Pan-India Delivery
              </h2>

              <p className="mt-2 text-xs leading-relaxed text-[#404040]">
                Enter your email to receive your first-order code{" "}
                <span className="rounded bg-[#F6F3EC] px-1.5 py-0.5 font-mono font-semibold text-[#121212]">
                  WELCOME10
                </span>{" "}
                in your inbox—automatically copied and ready at checkout.
              </p>

              <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
                {/* Optional 1-Tap Skin Goal Pills */}
                <div>
                  <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6B7280]">
                    Skin focus (optional):
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {SKIN_GOALS.map((goal) => {
                      const active = skinGoal === goal;
                      return (
                        <button
                          key={goal}
                          type="button"
                          onClick={() => setSkinGoal(active ? "" : goal)}
                          className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] font-medium transition ${
                            active
                              ? "border-[#121212] bg-[#121212] text-[#D8F151]"
                              : "border-[#121212]/12 bg-[#F6F3EC] text-[#404040] hover:border-[#121212]/35"
                          }`}
                        >
                          {goal}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="h-11 w-full rounded-full border border-[#121212]/20 bg-white px-4 text-sm text-[#121212] placeholder:text-[#6B7280] focus:border-[#121212] focus:outline-none"
                  />
                  {errorMsg && (
                    <p className="mt-1.5 text-xs text-rose-600">{errorMsg}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#D8F151] px-5 text-xs font-bold uppercase tracking-[0.14em] text-[#121212] transition hover:bg-[#cbe738] disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Sending WELCOME10...</span>
                    </>
                  ) : (
                    <>
                      <span>Unlock 10% Off + Free Delivery</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>
              </form>

              <p className="mt-3 text-center text-[10px] text-[#6B7280]">
                Single privilege code per order • shophyphen.in • Free delivery across India
              </p>
            </>
          ) : (
            <div className="py-2 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#ECFCCB] text-[#15803d]">
                <Check className="h-5 w-5" strokeWidth={2.2} />
              </div>
              <p className="mt-3 text-[11px] font-bold uppercase tracking-[0.18em] text-[#15803d]">
                WELCOME10 COPIED ✓
              </p>
              <h2 className="mt-1.5 font-display text-xl font-semibold text-[#121212]">
                Your HYPHEN Privilege Is Ready
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#404040]">
                We&apos;ve sent{" "}
                <strong className="font-mono text-[#121212]">WELCOME10</strong>{" "}
                to your inbox and saved <strong>10% Off + Free Delivery</strong>{" "}
                for your bag.
              </p>

              <div className="mt-5 flex flex-col gap-2.5">
                <Link
                  href="/collections/bestsellers"
                  onClick={() => handleClose("after_convert")}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#121212] text-xs font-bold uppercase tracking-[0.14em] text-[#D8F151] hover:bg-[#262626]"
                >
                  <span>Shop HYPHEN Bestsellers</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/shop"
                  onClick={() => handleClose("after_convert")}
                  className="inline-flex h-10 items-center justify-center rounded-full border border-[#121212] text-xs font-semibold uppercase tracking-[0.14em] text-[#121212] hover:bg-[#F6F3EC]"
                >
                  Browse All 68 Formulas
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
