"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/ToastProvider";
import { trackEvent } from "@/lib/analytics/events";
import {
  lookupIndianPincode,
  type PincodeLookupResult,
} from "@/lib/checkout/pincode-lookup";
import {
  CASHFREE_PROXY_HOST,
  CASHFREE_PROXY_ORIGIN,
  buildCashfreeProxyUrl,
  getLocalOrder,
  isAdminTestEmail,
  saveLocalOrder,
} from "@/lib/payments/cashfree-proxy";
import {
  createFirestoreOrder,
  initializeAnonymousAuth,
  logAbandonedCart,
  markFirestoreOrderPaid,
  markFirestoreThankYouReached,
  saveUserCheckoutProfile,
  updateAbandonedCartStatus,
} from "@/lib/firebase/firestore-sync";
import {
  captureAdAttribution,
  notifyPaymentInitiatedClient,
  notifyPaymentSuccessClientFallback,
  trackAdLeadActionClient,
} from "@/lib/notifications/client";
import { formatINR, getFreeGiftsForCart } from "@/lib/pricing/calculator";
import {
  INDIAN_STATES,
  cleanIndianPhone,
  isValidOptionalEmail,
  synthesizeFallbackEmail,
} from "@/lib/validation/schemas";
import type { Order, ShippingAddress } from "@/types/commerce";

const CHECKOUT_DRAFT_KEY = "hyphen_checkout_data_v1";

interface ActiveOrderSession {
  orderId: string;
  orderNumber: string;
  gatewayOrderId: string;
  amountPaise: number;
  customerEmail: string;
  customerPhone: string;
}

interface CheckoutFormState {
  phone: string;
  name: string;
  email: string;
  postalCode: string;
  addressLine1: string;
  landmark: string;
  city: string;
  state: string;
}

interface GstFormState {
  companyName: string;
  gstin: string;
}

type CheckoutFieldKey =
  | "phone"
  | "name"
  | "email"
  | "postalCode"
  | "addressLine1"
  | "city"
  | "state"
  | "companyName"
  | "gstin";

const FIELD_ORDER: CheckoutFieldKey[] = [
  "phone",
  "name",
  "email",
  "postalCode",
  "addressLine1",
  "city",
  "state",
  "companyName",
  "gstin",
];

export default function CheckoutPage() {
  const router = useRouter();
  const { items, coupon, couponError, totals, applyCoupon, removeCoupon, clearCart } =
    useCart();
  const { user } = useAuth();
  const { toast } = useToast();

  const [form, setForm] = useState<CheckoutFormState>({
    phone: "",
    name: user?.displayName ?? "",
    email: user?.email ?? "",
    postalCode: "",
    addressLine1: "",
    landmark: "",
    city: "",
    state: "",
  });
  const [hasGst, setHasGst] = useState(false);
  const [gstDetails, setGstDetails] = useState<GstFormState>({
    companyName: "",
    gstin: "",
  });
  const [couponInput, setCouponInput] = useState("");
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [draftHydrated, setDraftHydrated] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<CheckoutFieldKey, string>>
  >({});
  const [pincodeLoading, setPincodeLoading] = useState(false);
  const [pincodeSuccess, setPincodeSuccess] = useState(false);
  const pincodeCacheRef = useRef<Record<string, PincodeLookupResult>>({});
  const latestPincodeRef = useRef<string>("");
  const pincodeAbortRef = useRef<AbortController | null>(null);
  const contactCompletedRef = useRef(false);

  const [processing, setProcessing] = useState(false);
  const [verifyingPayment, setVerifyingPayment] = useState(false);
  const [iframeUrl, setIframeUrl] = useState<string | null>(null);
  const [isIframeOpen, setIsIframeOpen] = useState(false);
  const [iframeOpened, setIframeOpened] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const activeSessionRef = useRef<ActiveOrderSession | null>(null);

  const adminTestActive = isAdminTestEmail(form.email);
  const freeGifts = useMemo(() => getFreeGiftsForCart(items), [items]);
  const payablePreviewPaise = adminTestActive ? 100 : totals.totalPaise;

  // 1. Mount & Pre-Warm: Anonymous auth, draft hydration, ?coupon= auto-apply
  useEffect(() => {
    void initializeAnonymousAuth();
    void import("@/lib/firebase/firestore-sync");

    try {
      const raw = window.localStorage.getItem(CHECKOUT_DRAFT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          form?: Partial<CheckoutFormState>;
          hasGst?: boolean;
          gstDetails?: Partial<GstFormState>;
          couponCode?: string;
        };
        if (parsed.form) {
          setForm((prev) => ({
            ...prev,
            ...parsed.form,
            name: parsed.form?.name || prev.name,
            email: parsed.form?.email || prev.email,
          }));
          if ((parsed.form.postalCode || "").length === 6 && parsed.form.city && parsed.form.state) {
            pincodeCacheRef.current[parsed.form.postalCode!] = {
              city: parsed.form.city,
              state: parsed.form.state,
            };
            setPincodeSuccess(true);
          }
        }
        if (typeof parsed.hasGst === "boolean") setHasGst(parsed.hasGst);
        if (parsed.gstDetails) {
          setGstDetails((prev) => ({ ...prev, ...parsed.gstDetails }));
        }
        if (parsed.couponCode) setCouponInput(parsed.couponCode);
      }
    } catch {
      // Ignore storage errors
    } finally {
      setDraftHydrated(true);
    }

    try {
      const params = new URLSearchParams(window.location.search);
      const paymentErr =
        params.get("payment_error") ||
        (params.get("status") === "failed" ? params.get("error") : null);
      if (paymentErr) {
        setServerError(paymentErr);
      }
    } catch {
      // Ignore query parse error
    }
  }, []);

  const applyCouponRef = useRef<boolean>(false);

  // Apply ?coupon= query param or saved draft coupon once cart items & draft are ready
  useEffect(() => {
    if (!draftHydrated || items.length === 0 || coupon || applyCouponRef.current) return;
    try {
      const params = new URLSearchParams(window.location.search);
      const urlCoupon = params.get("coupon")?.trim().toUpperCase();
      let draftCoupon = "";
      if (!urlCoupon) {
        const raw = window.localStorage.getItem(CHECKOUT_DRAFT_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as { couponCode?: string };
          draftCoupon = (parsed.couponCode || "").trim().toUpperCase();
        }
      }
      const targetCode = (urlCoupon || draftCoupon).split(/[,\s]+/)[0] || "";
      if (targetCode) {
        applyCouponRef.current = true;
        setCouponInput(targetCode);
        void applyCoupon(targetCode, form.email);
      }
    } catch {
      // Ignore URL parse errors
    }
  }, [applyCoupon, coupon, draftHydrated, form.email, items.length]);

  // Continuously persist form edits & coupon code to localStorage
  useEffect(() => {
    if (!draftHydrated) return;
    try {
      window.localStorage.setItem(
        CHECKOUT_DRAFT_KEY,
        JSON.stringify({
          form,
          hasGst,
          gstDetails,
          couponCode: coupon?.code || couponInput,
        })
      );
    } catch {
      // Ignore storage errors
    }
  }, [coupon?.code, couponInput, draftHydrated, form, gstDetails, hasGst]);

  // Analytics & Ad Lead tracking on checkout mount
  useEffect(() => {
    trackEvent("begin_checkout", {
      currency: "INR",
      value: totals.totalPaise / 100,
    });
    void trackAdLeadActionClient("checkout_step", {
      amountRupees: totals.totalPaise / 100,
      detail: `Opened Prepaid Checkout (${items.length} items)`,
    });
  }, [items.length, totals.totalPaise]);

  // Pre-fill auth email/name if user signs in after mount
  useEffect(() => {
    if (!user) return;
    setForm((prev) => ({
      ...prev,
      name: prev.name || user.displayName || "",
      email: prev.email || user.email || "",
    }));
  }, [user]);

  // Debounced real-time abandoned cart capture
  useEffect(() => {
    if (items.length === 0) return;
    const cleanPhone = cleanIndianPhone(form.phone);
    const hasEmail = Boolean(form.email.trim() && isValidOptionalEmail(form.email));
    if (cleanPhone.length < 10 && !hasEmail) return;

    const timer = setTimeout(() => {
      void logAbandonedCart({
        email: form.email.trim(),
        phone: cleanPhone,
        name: form.name.trim(),
        items,
        subtotalPaise: totals.totalPaise,
        status: "active",
      });
    }, 800);

    return () => clearTimeout(timer);
  }, [form.email, form.name, form.phone, items, totals.totalPaise]);

  const setFieldValue = (key: keyof CheckoutFormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => {
      if (!prev[key as CheckoutFieldKey]) return prev;
      const next = { ...prev };
      delete next[key as CheckoutFieldKey];
      return next;
    });
  };

  // Progressive Blur Handlers
  const handlePhoneBlur = () => {
    const clean = cleanIndianPhone(form.phone);
    if (clean.length !== 10 || !/^[6-9]\d{9}$/.test(clean)) {
      setFieldErrors((prev) => ({
        ...prev,
        phone: "Enter a valid 10-digit Indian mobile number",
      }));
      return;
    }
    setFieldValue("phone", clean);
    if (items.length > 0) {
      void logAbandonedCart({
        phone: clean,
        email: form.email.trim(),
        name: form.name.trim(),
        items,
        subtotalPaise: totals.totalPaise,
        status: "active",
      });
    }
    if (form.name.trim().length >= 2 && !contactCompletedRef.current) {
      contactCompletedRef.current = true;
      trackEvent("contact_completed", { phone_entered: true });
      void trackAdLeadActionClient("contact_completed", {
        amountRupees: totals.totalPaise / 100,
        detail: "Phone & Name completed",
      });
    }
  };

  const handleNameBlur = () => {
    const trimmed = form.name.trim();
    if (trimmed.length < 2) {
      setFieldErrors((prev) => ({
        ...prev,
        name: "Full name is required",
      }));
      return;
    }
    const clean = cleanIndianPhone(form.phone);
    if (/^[6-9]\d{9}$/.test(clean) && !contactCompletedRef.current) {
      contactCompletedRef.current = true;
      trackEvent("contact_completed", { phone_entered: true });
      void trackAdLeadActionClient("contact_completed", {
        amountRupees: totals.totalPaise / 100,
        detail: "Phone & Name completed",
      });
    }
  };

  const handleEmailBlur = () => {
    const trimmed = form.email.trim();
    if (!trimmed) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.email;
        return next;
      });
      return;
    }
    if (!isValidOptionalEmail(trimmed)) {
      setFieldErrors((prev) => ({
        ...prev,
        email: "Enter a valid email address",
      }));
      return;
    }
    if (items.length > 0) {
      void logAbandonedCart({
        email: trimmed,
        phone: cleanIndianPhone(form.phone),
        name: form.name.trim(),
        items,
        subtotalPaise: totals.totalPaise,
        status: "active",
      });
    }
  };

  // Auto PIN Code Resolution with Cache + 3.5s AbortController + Race Guard
  const handlePincodeChange = async (rawVal: string) => {
    const cleanPin = rawVal.replace(/\D/g, "").slice(0, 6);
    latestPincodeRef.current = cleanPin;
    setForm((prev) => ({ ...prev, postalCode: cleanPin }));
    setPincodeSuccess(false);

    if (cleanPin.length < 6) {
      pincodeAbortRef.current?.abort();
      setPincodeLoading(false);
      return;
    }

    const cached = pincodeCacheRef.current[cleanPin];
    if (cached) {
      setForm((prev) => ({
        ...prev,
        postalCode: cleanPin,
        city: cached.city,
        state: cached.state,
      }));
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.postalCode;
        delete next.city;
        delete next.state;
        return next;
      });
      setPincodeSuccess(true);
      return;
    }

    pincodeAbortRef.current?.abort();
    const controller = new AbortController();
    pincodeAbortRef.current = controller;
    setPincodeLoading(true);

    const resolved = await lookupIndianPincode(cleanPin, controller.signal);
    if (latestPincodeRef.current !== cleanPin) return;

    setPincodeLoading(false);
    if (resolved) {
      pincodeCacheRef.current[cleanPin] = resolved;
      setForm((prev) => ({
        ...prev,
        postalCode: cleanPin,
        city: resolved.city,
        state: resolved.state,
      }));
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.postalCode;
        delete next.city;
        delete next.state;
        return next;
      });
      setPincodeSuccess(true);
    }
  };

  const handlePincodeBlur = () => {
    if (!/^\d{6}$/.test(form.postalCode.trim())) {
      setFieldErrors((prev) => ({
        ...prev,
        postalCode: "Enter a valid 6-digit Indian PIN code",
      }));
    }
  };

  const validateAndGetErrors = (): Partial<Record<CheckoutFieldKey, string>> => {
    const errs: Partial<Record<CheckoutFieldKey, string>> = {};
    const cleanPhone = cleanIndianPhone(form.phone);
    if (cleanPhone.length !== 10 || !/^[6-9]\d{9}$/.test(cleanPhone)) {
      errs.phone = "Enter a valid 10-digit Indian mobile number";
    }
    if (form.name.trim().length < 2) {
      errs.name = "Full name is required (at least 2 characters)";
    }
    if (form.email.trim() && !isValidOptionalEmail(form.email)) {
      errs.email = "Enter a valid email address";
    }
    if (!/^\d{6}$/.test(form.postalCode.trim())) {
      errs.postalCode = "Enter a valid 6-digit PIN code";
    }
    if (form.addressLine1.trim().length < 4) {
      errs.addressLine1 = "Street address is required (min 4 characters)";
    }
    if (!form.city.trim()) {
      errs.city = "City is required";
    }
    if (!form.state.trim()) {
      errs.state = "Please select your state";
    }
    if (hasGst) {
      if (gstDetails.companyName.trim().length < 2) {
        errs.companyName = "Registered company name is required for GST invoice";
      }
      if (gstDetails.gstin.trim().length < 15) {
        errs.gstin = "Enter a valid 15-character GSTIN";
      }
    }
    return errs;
  };

  const handleApplyCouponSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setApplyingCoupon(true);
    const ok = await applyCoupon(couponInput, form.email.trim());
    setApplyingCoupon(false);
    if (ok) {
      toast(`Coupon ${couponInput.trim().toUpperCase()} applied!`, "success");
    }
  };

  const finalizeVerifiedOrder = useCallback(
    async (
      session: ActiveOrderSession,
      payload: { paymentId?: string; cfOrderId?: string }
    ) => {
      setVerifyingPayment(true);
      setServerError(null);

      try {
        let verifiedOnServer = false;
        let resolvedPaymentId = payload.paymentId;
        const localOrd =
          getLocalOrder(session.orderId) || getLocalOrder(session.gatewayOrderId);

        const serverVerifyRes = await fetch("/api/payments/cashfree-verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: session.orderId,
            gatewayOrderId: session.gatewayOrderId,
            cfOrderId: payload.cfOrderId,
            paymentId: payload.paymentId,
            attribution: captureAdAttribution(),
            orderSnapshot: localOrd
              ? {
                  orderNumber: localOrd.orderNumber,
                  customerName: localOrd.shippingAddressSnapshot.name,
                  customerEmail: localOrd.shippingAddressSnapshot.email,
                  customerPhone: localOrd.shippingAddressSnapshot.phone,
                  shippingAddress: `${localOrd.shippingAddressSnapshot.addressLine1}, ${localOrd.shippingAddressSnapshot.city}, ${localOrd.shippingAddressSnapshot.state} ${localOrd.shippingAddressSnapshot.postalCode}`,
                  totalPaise: localOrd.totals.totalPaise,
                  couponCode: localOrd.couponCode,
                  items: localOrd.items.map((i) => ({
                    name: i.productName,
                    size: i.size,
                    quantity: i.quantity,
                    lineTotalPaise: i.lineTotalPaise,
                  })),
                }
              : undefined,
          }),
        });

        const data = (await serverVerifyRes.json().catch(() => ({}))) as {
          verified?: boolean;
          orderStatus?: string;
          paymentId?: string;
          error?: string;
        };

        if (!serverVerifyRes.ok || !data.verified) {
          throw new Error(
            data.error ||
              `Payment verification pending (status: ${data.orderStatus || "UNKNOWN"}).`
          );
        }

        verifiedOnServer = true;
        if (data.paymentId) resolvedPaymentId = data.paymentId;

        const finalPaymentId = resolvedPaymentId || `CF_${session.orderNumber}`;
        if (localOrd) {
          localOrd.status = "confirmed";
          localOrd.payment.provider = "cashfree_proxy";
          localOrd.payment.proxyDomain = CASHFREE_PROXY_HOST;
          localOrd.payment.providerOrderId = session.gatewayOrderId;
          localOrd.payment.providerPaymentId = finalPaymentId;
          localOrd.payment.status = "captured";
          localOrd.updatedAt = new Date().toISOString();
          saveLocalOrder(localOrd);
        }

        await Promise.allSettled([
          markFirestoreThankYouReached(session.orderId),
          markFirestoreOrderPaid(session.orderId, {
            paymentId: finalPaymentId,
            cfOrderId: payload.cfOrderId,
            gatewayOrderId: session.gatewayOrderId,
          }),
          updateAbandonedCartStatus(
            session.customerPhone,
            session.customerEmail,
            "paid",
            { orderId: session.orderId }
          ),
        ]);

        if (!verifiedOnServer && localOrd) {
          notifyPaymentSuccessClientFallback({
            orderNumber: session.orderNumber,
            paymentId: finalPaymentId,
            customerName: localOrd.shippingAddressSnapshot.name,
            phone: localOrd.shippingAddressSnapshot.phone,
            email: localOrd.shippingAddressSnapshot.email,
            address: `${localOrd.shippingAddressSnapshot.addressLine1}, ${localOrd.shippingAddressSnapshot.city}, ${localOrd.shippingAddressSnapshot.state} ${localOrd.shippingAddressSnapshot.postalCode}`,
            items: localOrd.items.map((i) => ({
              name: i.productName,
              size: i.size,
              qty: i.quantity,
              lineTotalRupees: i.lineTotalPaise / 100,
            })),
            totalRupees: session.amountPaise / 100,
          });
        }

        trackEvent("purchase", {
          transaction_id: session.orderNumber,
          currency: "INR",
          value: session.amountPaise / 100,
        });

        clearCart();
        try {
          window.localStorage.removeItem(CHECKOUT_DRAFT_KEY);
        } catch {
          // ignore
        }
        toast(`Order ${session.orderNumber} confirmed!`, "success");
        router.push(
          `/checkout/success?orderId=${encodeURIComponent(
            session.orderId
          )}&gatewayOrderId=${encodeURIComponent(
            session.gatewayOrderId
          )}&paymentId=${encodeURIComponent(finalPaymentId)}${
            payload.cfOrderId
              ? `&cf_order_id=${encodeURIComponent(payload.cfOrderId)}`
              : ""
          }&gateway=cashfree&status=success`
        );
      } catch (err) {
        setServerError(
          err instanceof Error
            ? err.message
            : "Payment received, but verification encountered a delay. Please check Orders."
        );
      } finally {
        setVerifyingPayment(false);
        setProcessing(false);
      }
    },
    [clearCart, router, toast]
  );

  const handleCancelledAttempt = useCallback(
    (reason: string, errMessage?: string) => {
      setIsIframeOpen(false);
      setIframeUrl(null);
      setIframeOpened(false);
      setProcessing(false);
      const session = activeSessionRef.current;
      const phone = session?.customerPhone || cleanIndianPhone(form.phone);
      const email =
        session?.customerEmail ||
        form.email.trim() ||
        (phone ? synthesizeFallbackEmail(phone) : "");
      setServerError(
        errMessage ||
          "Payment did not complete. Please retry to finish your HYPHEN order."
      );
      if (phone || email) {
        void updateAbandonedCartStatus(phone, email, "failed", {
          ...(session?.orderId ? { orderId: session.orderId } : {}),
          failedReason: reason.slice(0, 280),
        });
      }
      if (!errMessage) {
        toast(
          "Payment window closed. Complete your payment whenever you're ready.",
          "info"
        );
      }
    },
    [form.email, form.phone, toast]
  );

  // Cross-Origin postMessage Listener strictly validated against myinternships.online
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!event.origin.includes(CASHFREE_PROXY_HOST)) return;
      const data = event.data as Record<string, unknown> | null;
      if (!data || typeof data !== "object") return;

      const msgType = typeof data.type === "string" ? data.type : "";
      const session = activeSessionRef.current;

      if (msgType === "SEAMLESS_PAYMENT_OPENED" || msgType === "CASHFREE_OPENED") {
        setIframeOpened(true);
        setProcessing(false);
        return;
      }

      if (
        msgType === "CASHFREE_SUCCESS" ||
        msgType === "SEAMLESS_PAYMENT_SUCCESS"
      ) {
        setIsIframeOpen(false);
        setIframeUrl(null);
        setIframeOpened(false);
        const nestedPayload =
          typeof data.payload === "object" && data.payload !== null
            ? (data.payload as Record<string, unknown>)
            : null;
        const resolvedOrderId =
          (typeof nestedPayload?.orderId === "string" && nestedPayload.orderId) ||
          (typeof nestedPayload?.order_id === "string" && nestedPayload.order_id) ||
          (typeof data.orderId === "string" && data.orderId) ||
          (typeof data.order_id === "string" && data.order_id) ||
          session?.gatewayOrderId ||
          "";
        const paymentId =
          (typeof nestedPayload?.paymentId === "string" && nestedPayload.paymentId) ||
          (typeof nestedPayload?.cf_payment_id === "string" &&
            nestedPayload.cf_payment_id) ||
          (typeof nestedPayload?.payment_id === "string" &&
            nestedPayload.payment_id) ||
          (typeof data.paymentId === "string" && data.paymentId) ||
          (typeof data.payment_id === "string" && data.payment_id) ||
          (typeof data.cf_payment_id === "string" && data.cf_payment_id) ||
          undefined;
        const cfOrderId =
          nestedPayload?.cf_order_id !== undefined
            ? String(nestedPayload.cf_order_id)
            : data.cf_order_id !== undefined
            ? String(data.cf_order_id)
            : undefined;

        if (session) {
          void finalizeVerifiedOrder(session, { paymentId, cfOrderId });
        } else if (resolvedOrderId) {
          clearCart();
          router.push(
            `/checkout/success?orderId=${encodeURIComponent(
              resolvedOrderId
            )}&gateway=cashfree&status=success`
          );
        }
      } else if (
        msgType === "CASHFREE_DISMISSED" ||
        msgType === "SEAMLESS_PAYMENT_DISMISSED"
      ) {
        handleCancelledAttempt("Customer closed Cashfree payment modal");
      } else if (
        msgType === "CASHFREE_FAILED" ||
        msgType === "CASHFREE_ERROR" ||
        msgType === "SEAMLESS_PAYMENT_ERROR" ||
        msgType === "SEAMLESS_PAYMENT_FAILED"
      ) {
        const errMsg =
          typeof data.error === "string"
            ? data.error
            : "Payment was not completed. Please try again.";
        handleCancelledAttempt(errMsg, errMsg);
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [clearCart, finalizeVerifiedOrder, handleCancelledAttempt, router]);

  if (items.length === 0 && !verifyingPayment) {
    return (
      <div className="container-editorial py-16 text-center">
        <h1 className="font-display text-2xl font-medium">Your bag is empty</h1>
        <p className="mt-2 text-sm text-[var(--color-ink-secondary)]">
          Add products to your bag before checking out.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded-full bg-[#121212] px-6 py-3 text-xs font-medium uppercase tracking-wider text-white"
        >
          Shop Formulas
        </Link>
      </div>
    );
  }

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateAndGetErrors();
    setFieldErrors(errs);

    const firstBadField = FIELD_ORDER.find((k) => Boolean(errs[k]));
    if (firstBadField) {
      const msg = errs[firstBadField] || "Please check the highlighted fields.";
      toast(msg, "error");
      const el = document.getElementById(`checkout-${firstBadField}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.focus({ preventScroll: true });
      }
      return;
    }

    const cleanPhone = cleanIndianPhone(form.phone);
    const effectiveEmail =
      form.email.trim() || synthesizeFallbackEmail(cleanPhone);
    const fullAddressLine = form.landmark.trim()
      ? `${form.addressLine1.trim()}, Near ${form.landmark.trim()}`
      : form.addressLine1.trim();

    const address: ShippingAddress = {
      name: form.name.trim(),
      phone: cleanPhone,
      email: effectiveEmail,
      addressLine1: fullAddressLine,
      landmark: form.landmark.trim() || undefined,
      city: form.city.trim(),
      state: form.state.trim(),
      postalCode: form.postalCode.trim(),
      country: "IN",
      gstDetails: hasGst
        ? {
            companyName: gstDetails.companyName.trim(),
            gstin: gstDetails.gstin.trim().toUpperCase(),
          }
        : null,
    };

    setProcessing(true);
    setServerError(null);
    trackEvent("begin_checkout", {
      currency: "INR",
      value: totals.totalPaise / 100,
    });

    try {
      let session: ActiveOrderSession | null = null;

      try {
        const checkoutRes = await fetch("/api/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: items.map((i) => ({
              productId: i.productId,
              variantId: i.variantId,
              quantity: i.quantity,
            })),
            couponCode: coupon?.code,
            expectedTotalPaise: payablePreviewPaise,
            shippingAddress: address,
          }),
        });

        if (checkoutRes.ok) {
          const checkoutData = (await checkoutRes.json()) as {
            orderId: string;
            orderNumber: string;
            payment: {
              providerOrderId: string;
              amountPaise: number;
            };
          };
          session = {
            orderId: checkoutData.orderId,
            orderNumber: checkoutData.orderNumber,
            gatewayOrderId: checkoutData.payment.providerOrderId,
            amountPaise: checkoutData.payment.amountPaise,
            customerEmail: effectiveEmail,
            customerPhone: cleanPhone,
          };
        } else if (checkoutRes.status >= 400 && checkoutRes.status < 404) {
          const errData = (await checkoutRes.json().catch(() => ({}))) as {
            error?: string;
          };
          setServerError(errData.error || "Checkout validation failed.");
          setProcessing(false);
          return;
        }
      } catch {
        // Static export fallback below
      }

      if (!session) {
        const rand = Math.floor(100000 + Math.random() * 900000);
        const orderId = `ord_${Date.now()}_${Math.random()
          .toString(36)
          .slice(2, 7)}`;
        const orderNumber = `HYP-${rand}`;
        const gatewayOrderId = `HYP_${Date.now()}_${Math.floor(
          1000 + Math.random() * 9000
        )}`;
        session = {
          orderId,
          orderNumber,
          gatewayOrderId,
          amountPaise: payablePreviewPaise,
          customerEmail: effectiveEmail,
          customerPhone: cleanPhone,
        };
      }

      const now = new Date().toISOString();
      const localPendingOrder: Order = {
        id: session.orderId,
        orderNumber: session.orderNumber,
        guestEmail: effectiveEmail,
        status: "pending_payment",
        currency: "INR",
        couponCode:
          coupon && totals.discountPaise > 0 ? coupon.code : undefined,
        items: items.map((i) => ({
          productId: i.productId,
          variantId: i.variantId,
          sku: i.sku,
          productName: i.name,
          variantName: i.variantName,
          size: i.size,
          imageUrl: i.imageUrl,
          unitPricePaise: i.unitPricePaise,
          quantity: i.quantity,
          lineTotalPaise: i.unitPricePaise * i.quantity,
        })),
        totals: {
          subtotalPaise: totals.subtotalPaise,
          discountPaise: totals.discountPaise,
          shippingPaise: totals.shippingPaise,
          taxPaise: totals.taxPaise,
          totalPaise: session.amountPaise,
        },
        shippingAddressSnapshot: address,
        payment: {
          provider: "cashfree_proxy",
          proxyDomain: CASHFREE_PROXY_HOST,
          providerOrderId: session.gatewayOrderId,
          status: "pending",
        },
        statusHistory: [
          {
            id: `evt_${Date.now()}`,
            fromStatus: null,
            toStatus: "pending_payment",
            actor: effectiveEmail,
            source: "checkout",
            reason: "Initiated 100% Prepaid Cashfree Payment Gateway checkout.",
            timestamp: now,
          },
        ],
        createdAt: now,
        updatedAt: now,
      };
      saveLocalOrder(localPendingOrder);
      activeSessionRef.current = session;

      void Promise.allSettled([
        createFirestoreOrder({
          orderId: session.orderId,
          orderNumber: session.orderNumber,
          gatewayOrderId: session.gatewayOrderId,
          shippingAddress: address,
          items,
          freeGifts,
          subtotalPaise: totals.subtotalPaise,
          discountPaise: totals.discountPaise,
          prepaidDiscountPaise: totals.prepaidDiscountPaise || 0,
          shippingPaise: totals.shippingPaise,
          taxPaise: totals.taxPaise,
          totalPaise: session.amountPaise,
          couponCode:
            coupon && totals.discountPaise > 0 ? coupon.code : undefined,
        }),
        logAbandonedCart({
          email: effectiveEmail,
          phone: cleanPhone,
          name: address.name,
          items,
          subtotalPaise: session.amountPaise,
          orderId: session.orderId,
          status: "pending",
        }),
        saveUserCheckoutProfile(address),
      ]);

      notifyPaymentInitiatedClient({
        orderNumber: session.orderNumber,
        gatewayDomain: `${CASHFREE_PROXY_HOST} (Proxy)`,
        customerName: address.name,
        phone: address.phone,
        email: address.email,
        address: address.addressLine1,
        city: address.city,
        state: address.state,
        postalCode: address.postalCode,
        items: items.map((i) => ({
          name: i.name,
          size: i.size,
          qty: i.quantity,
          lineTotalRupees: (i.unitPricePaise * i.quantity) / 100,
        })),
        subtotalRupees: totals.subtotalPaise / 100,
        discountRupees: totals.discountPaise / 100,
        shippingRupees: totals.shippingPaise / 100,
        totalRupees: session.amountPaise / 100,
      });

      const productSummary =
        items.length === 1
          ? `${items[0]!.name} (${items[0]!.size})`
          : `HYPHEN Skincare Order ${session.orderNumber} (${items.length} items)`;

      const proxyUrl = buildCashfreeProxyUrl({
        orderId: session.gatewayOrderId,
        internalOrderId: session.orderId,
        amountPaise: session.amountPaise,
        customerName: address.name,
        customerEmail: effectiveEmail,
        customerPhone: cleanPhone,
        productInfo: productSummary,
        embed: true,
      });

      setIframeOpened(false);
      setIframeUrl(proxyUrl);
      setIsIframeOpen(true);
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : "Network error while preparing Cashfree payment gateway."
      );
      setProcessing(false);
    }
  };

  return (
    <>
      <link
        rel="preconnect"
        href={CASHFREE_PROXY_ORIGIN}
        crossOrigin="anonymous"
      />
      <link rel="dns-prefetch" href={CASHFREE_PROXY_ORIGIN} />

      <div className="container-editorial py-12 pb-32 lg:py-16 lg:pb-32">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border-subtle)] pb-5">
          <h1 className="font-display text-[var(--text-h1)] font-medium text-[#121212]">
            Secure Checkout
          </h1>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-bg-sage)] px-3.5 py-1 text-xs font-semibold text-[#15803d]">
            <Lock className="h-3.5 w-3.5" /> FREE Pan-India Delivery • 100% Prepaid (UPI, Cards &amp; NetBanking)
          </span>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <form
            id="checkout-form"
            onSubmit={handleFormSubmit}
            className="space-y-5 lg:col-span-7"
            noValidate
          >
            <h2 className="font-display text-lg font-medium">
              Contact &amp; Shipping Address
            </h2>

            {adminTestActive && (
              <div className="flex items-center gap-2 rounded-2xl border border-[var(--color-accent-lime)] bg-[#F7FDE2] px-4 py-3 text-xs font-medium text-[#121212]">
                <Sparkles className="h-4 w-4 shrink-0 text-[var(--color-accent-cobalt)]" />
                <span>
                  Admin Live Test Mode active for <strong>{form.email}</strong>{" "}
                  — Cashfree gateway will charge <strong>₹1.00</strong>.
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="checkout-phone"
                  className="block text-xs font-medium uppercase tracking-wider"
                >
                  10-Digit Mobile *
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={12}
                  value={form.phone}
                  onChange={(e) => setFieldValue("phone", e.target.value)}
                  onBlur={handlePhoneBlur}
                  placeholder="9876543210"
                  aria-invalid={Boolean(fieldErrors.phone)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--color-border-strong)] bg-white px-3.5 py-2.5 text-sm"
                />
                {fieldErrors.phone && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.phone}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-xs font-medium uppercase tracking-wider"
                >
                  Full Name *
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setFieldValue("name", e.target.value)}
                  onBlur={handleNameBlur}
                  placeholder="Aarav Sharma"
                  aria-invalid={Boolean(fieldErrors.name)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--color-border-strong)] bg-white px-3.5 py-2.5 text-sm"
                />
                {fieldErrors.name && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.name}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="checkout-email"
                  className="block text-xs font-medium uppercase tracking-wider"
                >
                  Email Address (Optional — for Order Updates)
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setFieldValue("email", e.target.value)}
                  onBlur={handleEmailBlur}
                  placeholder="you@example.com"
                  aria-invalid={Boolean(fieldErrors.email)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--color-border-strong)] bg-white px-3.5 py-2.5 text-sm"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-postalCode"
                  className="block text-xs font-medium uppercase tracking-wider"
                >
                  6-Digit PIN Code *
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="checkout-postalCode"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={form.postalCode}
                    onChange={(e) => void handlePincodeChange(e.target.value)}
                    onBlur={handlePincodeBlur}
                    placeholder="400001"
                    aria-invalid={Boolean(fieldErrors.postalCode)}
                    className="w-full rounded-xl border border-[var(--color-border-strong)] bg-white px-3.5 py-2.5 pr-9 text-sm"
                  />
                  {pincodeLoading && (
                    <Loader2 className="absolute right-3 top-3 h-4 w-4 animate-spin text-[var(--color-accent-cobalt)]" />
                  )}
                  {!pincodeLoading && pincodeSuccess && (
                    <CheckCircle2 className="absolute right-3 top-3 h-4 w-4 text-[#15803d]" />
                  )}
                </div>
                {pincodeSuccess && form.city && (
                  <p className="mt-1 text-xs text-[#15803d]">
                    Auto-filled {form.city}, {form.state}
                  </p>
                )}
                {fieldErrors.postalCode && (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldErrors.postalCode}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="checkout-addressLine1"
                  className="block text-xs font-medium uppercase tracking-wider"
                >
                  House / Flat / Street Address *
                </label>
                <input
                  id="checkout-addressLine1"
                  type="text"
                  value={form.addressLine1}
                  onChange={(e) => setFieldValue("addressLine1", e.target.value)}
                  placeholder="Flat 402, Sea Breeze, Bandra West"
                  aria-invalid={Boolean(fieldErrors.addressLine1)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--color-border-strong)] bg-white px-3.5 py-2.5 text-sm"
                />
                {fieldErrors.addressLine1 && (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldErrors.addressLine1}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-landmark"
                  className="block text-xs font-medium uppercase tracking-wider"
                >
                  Landmark (Optional)
                </label>
                <input
                  id="checkout-landmark"
                  type="text"
                  value={form.landmark}
                  onChange={(e) => setFieldValue("landmark", e.target.value)}
                  placeholder="Near Linking Road"
                  className="mt-1.5 w-full rounded-xl border border-[var(--color-border-strong)] bg-white px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="checkout-city"
                  className="block text-xs font-medium uppercase tracking-wider"
                >
                  City / District *
                </label>
                <input
                  id="checkout-city"
                  type="text"
                  value={form.city}
                  onChange={(e) => setFieldValue("city", e.target.value)}
                  aria-invalid={Boolean(fieldErrors.city)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--color-border-strong)] bg-white px-3.5 py-2.5 text-sm"
                />
                {fieldErrors.city && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.city}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="checkout-state"
                  className="block text-xs font-medium uppercase tracking-wider"
                >
                  State *
                </label>
                <select
                  id="checkout-state"
                  value={form.state}
                  onChange={(e) => setFieldValue("state", e.target.value)}
                  aria-invalid={Boolean(fieldErrors.state)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--color-border-strong)] bg-white px-3.5 py-2.5 text-sm"
                >
                  <option value="">Select Indian State / UT</option>
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                {fieldErrors.state && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.state}</p>
                )}
              </div>
            </div>

            {/* Optional GST Invoice Toggle */}
            <div className="rounded-2xl border border-[var(--color-border-subtle)] bg-white p-4">
              <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold uppercase tracking-wider text-[#121212]">
                <input
                  type="checkbox"
                  checked={hasGst}
                  onChange={(e) => setHasGst(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#121212]"
                />
                Use GST Invoice for Business Claim (Optional)
              </label>

              {hasGst && (
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="checkout-companyName"
                      className="block text-xs font-medium uppercase tracking-wider"
                    >
                      Registered Company Name *
                    </label>
                    <input
                      id="checkout-companyName"
                      type="text"
                      value={gstDetails.companyName}
                      onChange={(e) => {
                        setGstDetails((prev) => ({
                          ...prev,
                          companyName: e.target.value,
                        }));
                        setFieldErrors((prev) => {
                          const next = { ...prev };
                          delete next.companyName;
                          return next;
                        });
                      }}
                      placeholder="HYPHEN Studios Pvt Ltd"
                      className="mt-1.5 w-full rounded-xl border border-[var(--color-border-strong)] bg-white px-3.5 py-2.5 text-sm"
                    />
                    {fieldErrors.companyName && (
                      <p className="mt-1 text-xs text-red-600">
                        {fieldErrors.companyName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-gstin"
                      className="block text-xs font-medium uppercase tracking-wider"
                    >
                      15-Char GSTIN *
                    </label>
                    <input
                      id="checkout-gstin"
                      type="text"
                      maxLength={20}
                      value={gstDetails.gstin}
                      onChange={(e) => {
                        setGstDetails((prev) => ({
                          ...prev,
                          gstin: e.target.value.toUpperCase(),
                        }));
                        setFieldErrors((prev) => {
                          const next = { ...prev };
                          delete next.gstin;
                          return next;
                        });
                      }}
                      placeholder="27AABCU9603R1ZM"
                      className="mt-1.5 w-full rounded-xl border border-[var(--color-border-strong)] bg-white px-3.5 py-2.5 text-sm uppercase"
                    />
                    {fieldErrors.gstin && (
                      <p className="mt-1 text-xs text-red-600">
                        {fieldErrors.gstin}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {serverError && (
              <div className="rounded-2xl border border-red-300 bg-red-50 p-3.5 text-xs text-red-700">
                {serverError}
              </div>
            )}

            <button
              type="submit"
              disabled={processing || verifyingPayment}
              data-testid="place-order-btn"
              className="w-full rounded-full bg-[var(--color-accent-lime)] py-4 text-xs font-bold uppercase tracking-[0.16em] text-[#121212] transition-colors hover:bg-[var(--color-accent-lime-hover)] disabled:opacity-50"
            >
              {verifyingPayment
                ? "Verifying Payment with Cashfree..."
                : processing
                ? "Opening Cashfree Checkout..."
                : adminTestActive
                ? `Pay ₹1.00 (Admin Test • Order Total ${formatINR(totals.totalPaise)})`
                : `Pay ${formatINR(totals.totalPaise)} (100% Prepaid)`}
            </button>

            <p className="flex items-center justify-center gap-2 text-xs text-[var(--color-ink-muted)]">
              <ShieldCheck className="h-4 w-4" />
              256-bit TLS encrypted Cashfree checkout. No COD — instant confirmation.
            </p>
          </form>

          <aside
            id="checkout-summary"
            className="h-fit rounded-3xl border border-[var(--color-border-subtle)] bg-white p-6 shadow-[var(--shadow-soft)] lg:col-span-5"
          >
            <h2 className="font-display text-base font-medium">
              Order Summary ({items.reduce((s, i) => s + i.quantity, 0)} items)
            </h2>
            <ul className="mt-4 divide-y divide-[var(--color-border-subtle)]">
              {items.map((item) => (
                <li
                  key={item.variantId}
                  className="flex justify-between py-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-[#121212]">{item.name}</p>
                    <p className="text-xs text-[var(--color-ink-muted)]">
                      {item.variantName} × {item.quantity}
                    </p>
                  </div>
                  <span className="font-medium tabular-nums">
                    {formatINR(item.unitPricePaise * item.quantity)}
                  </span>
                </li>
              ))}
              {freeGifts.map((gift) => (
                <li
                  key={gift.variantId}
                  className="flex justify-between py-3 text-sm text-[#15803d]"
                >
                  <div>
                    <p className="font-medium">{gift.name} (Free Gift)</p>
                    <p className="text-xs opacity-80">{gift.size} × 1</p>
                  </div>
                  <span className="font-semibold">FREE</span>
                </li>
              ))}
            </ul>

            {/* Direct Promo / Voucher Code Input */}
            <div className="mt-4 border-t border-[var(--color-border-subtle)] pt-4">
              {coupon ? (
                <div className="flex items-center justify-between rounded-xl bg-[var(--color-bg-sage)] px-3.5 py-2 text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-[#15803d]">
                    <Tag className="h-3.5 w-3.5" /> {coupon.code} applied (-
                    {formatINR(totals.discountPaise)})
                  </span>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="font-medium text-[#121212] underline"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCouponSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Privilege code (e.g. WELCOME10)"
                    className="flex-1 rounded-full border border-[var(--color-border-strong)] px-4 py-2 text-xs uppercase focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={applyingCoupon}
                    className="rounded-full border border-[#121212] px-4 py-2 text-xs font-semibold uppercase tracking-wider hover:bg-[#121212] hover:text-white disabled:opacity-50"
                  >
                    {applyingCoupon ? "..." : "Apply"}
                  </button>
                </form>
              )}
              <p className="mt-1.5 text-[11px] text-[var(--color-ink-muted)]">
                One coupon code may be applied per order.
              </p>
              {couponError && (
                <p className="mt-1.5 text-xs text-red-600">{couponError}</p>
              )}
            </div>

            <div className="mt-4 space-y-2 border-t border-[var(--color-border-subtle)] pt-4 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="tabular-nums">
                  {formatINR(totals.subtotalPaise)}
                </span>
              </div>
              {totals.discountPaise > 0 && (
                <div className="flex justify-between text-[var(--color-status-success)]">
                  <span>Discount ({coupon?.code})</span>
                  <span className="tabular-nums">
                    -{formatINR(totals.discountPaise)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="font-semibold text-[var(--color-status-success)] tabular-nums">
                  {totals.shippingPaise === 0
                    ? "FREE (No Min. Order)"
                    : formatINR(totals.shippingPaise)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-[var(--color-ink-muted)]">
                <span>Included GST (18%)</span>
                <span className="tabular-nums">{formatINR(totals.taxPaise)}</span>
              </div>
              <div className="flex justify-between border-t border-[var(--color-border-subtle)] pt-3 text-base font-semibold">
                <span>Total (100% Prepaid)</span>
                <span className="tabular-nums">
                  {formatINR(totals.totalPaise)}
                </span>
              </div>
            </div>
          </aside>
        </div>

        {/* Floating Bottom Sticky Checkout Capsule Bar */}
        <div className="fixed inset-x-0 bottom-0 z-30 px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:px-6">
          <div className="mx-auto flex max-w-[1160px] flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#121212]/12 bg-[#FFFDF8]/95 px-4 py-3 shadow-[0_12px_36px_rgba(18,18,18,0.14)] backdrop-blur-md sm:rounded-full sm:px-6">
            <div className="flex items-center gap-4">
              <div>
                <p className="text-xs font-semibold text-[#121212]">
                  {items.reduce((s, i) => s + i.quantity, 0)} items •{" "}
                  {totals.shippingPaise === 0
                    ? "Free Delivery (No Min.)"
                    : `Shipping ${formatINR(totals.shippingPaise)}`}
                </p>
                <p className="text-base font-bold tabular-nums text-[#121212]">
                  {adminTestActive ? "₹1 (Test)" : formatINR(totals.totalPaise)}{" "}
                  <span className="text-[11px] font-normal text-[var(--color-ink-muted)]">
                    (Incl. GST {formatINR(totals.taxPaise)})
                  </span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <a
                href="#checkout-summary"
                className="hidden rounded-full border border-[var(--color-border-strong)] bg-white px-4 py-2.5 text-xs font-semibold text-[#121212] hover:bg-[var(--color-bg-secondary)] sm:inline-flex"
              >
                Order Details
              </a>
              <button
                type="submit"
                form="checkout-form"
                disabled={processing || verifyingPayment}
                className="rounded-full bg-[var(--color-accent-lime)] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#121212] shadow-xs hover:bg-[var(--color-accent-lime-hover)] disabled:opacity-50"
              >
                {verifyingPayment
                  ? "Confirming..."
                  : processing
                  ? "Opening..."
                  : `Proceed to Pay ${
                      adminTestActive ? "₹1.00" : formatINR(totals.totalPaise)
                    }`}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* HYPHEN-Branded Cross-Domain Cashfree Proxy Iframe Modal */}
      {(isIframeOpen || verifyingPayment) && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="HYPHEN Secure Cashfree Payment Gateway"
          className="fixed inset-0 z-[75] flex items-center justify-center bg-black/45 p-0 backdrop-blur-sm"
        >
          {(!iframeOpened || verifyingPayment) && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
              <div className="w-full max-w-sm rounded-3xl border border-white/15 bg-[#121212] p-7 text-center text-white shadow-2xl">
                <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-[#D8F151]/35 bg-[#D8F151]/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D8F151]">
                  <Lock className="h-3 w-3" /> HYPHEN™ Encrypted Pay
                </div>
                <div className="mt-5 flex justify-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#D8F151]/30 bg-white/5">
                    <Loader2 className="h-6 w-6 animate-spin text-[#D8F151]" />
                  </div>
                </div>
                <h3 className="mt-4 font-display text-lg font-medium text-white">
                  {verifyingPayment
                    ? "Confirming Payment..."
                    : "Opening HYPHEN Cashfree"}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-white/70">
                  {verifyingPayment
                    ? "Verifying your payment status with Cashfree and locking in dispatch..."
                    : `Preparing UPI QR, Cards & NetBanking for ${
                        adminTestActive ? "₹1.00" : formatINR(totals.totalPaise)
                      }.`}
                </p>
              </div>
            </div>
          )}

          {isIframeOpen && (
            <button
              type="button"
              onClick={() =>
                handleCancelledAttempt("Customer closed Cashfree payment modal")
              }
              aria-label="Close payment window"
              className="absolute right-4 top-4 z-[100000] flex h-10 w-10 items-center justify-center rounded-full border border-black/15 bg-white/95 text-[#121212] shadow-xl transition-transform hover:scale-105"
            >
              <X className="h-5 w-5" />
            </button>
          )}

          {isIframeOpen && iframeUrl && (
            <iframe
              src={iframeUrl}
              title="HYPHEN Secure Cashfree Payment Gateway"
              className="relative z-10 h-full w-full border-0 bg-transparent"
              allow="payment *; clipboard-read *; clipboard-write *"
            />
          )}
        </div>
      )}
    </>
  );
}
