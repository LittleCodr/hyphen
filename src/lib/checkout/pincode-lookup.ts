import { normalizeIndianState } from "@/lib/validation/schemas";

export interface PincodeLookupResult {
  city: string;
  state: string;
}

export async function lookupIndianPincode(
  pin: string,
  signal?: AbortSignal
): Promise<PincodeLookupResult | null> {
  const cleanPin = pin.replace(/\D/g, "").slice(0, 6);
  if (cleanPin.length !== 6) return null;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3500);
  const onExternalAbort = () => controller.abort();
  signal?.addEventListener("abort", onExternalAbort, { once: true });

  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${cleanPin}`, {
      signal: controller.signal,
    });
    if (!res.ok) return null;

    const payload = (await res.json()) as Array<{
      Status?: string;
      PostOffice?: Array<{ District?: string; State?: string }>;
    }>;
    const first = payload?.[0];
    if (first?.Status !== "Success" || !first.PostOffice?.length) return null;

    const office = first.PostOffice[0]!;
    const city = (office.District || "").trim();
    const state = normalizeIndianState(office.State);
    if (!city || !state) return null;
    return { city, state };
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener("abort", onExternalAbort);
  }
}
