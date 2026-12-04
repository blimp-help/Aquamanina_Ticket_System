import { getApiUrl } from "./api";

export const DEFAULT_PRICING = {
  adultPrice: 300,
  childPrice: 200,
};

export const PRICING_STORAGE_KEY = "aquamarina_ticket_pricing";
export const PRICING_UPDATED_EVENT = "aquamarina-pricing-updated";

export function normalizePricing(raw) {
  const adult = Number(raw?.adultPrice);
  const child = Number(raw?.childPrice);
  return {
    adultPrice: Number.isFinite(adult) && adult >= 0 ? adult : DEFAULT_PRICING.adultPrice,
    childPrice: Number.isFinite(child) && child >= 0 ? child : DEFAULT_PRICING.childPrice,
    updatedAt: raw?.updatedAt || null,
  };
}

export function getStoredPricing() {
  if (typeof window === "undefined") {
    return { ...DEFAULT_PRICING, updatedAt: null };
  }
  try {
    const raw = localStorage.getItem(PRICING_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PRICING, updatedAt: null };
    return normalizePricing(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_PRICING, updatedAt: null };
  }
}

export function saveStoredPricing(pricing) {
  const normalized = normalizePricing(pricing);
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(PRICING_STORAGE_KEY, JSON.stringify(normalized));
      window.dispatchEvent(new CustomEvent(PRICING_UPDATED_EVENT, { detail: normalized }));
    } catch (err) {
      console.error("Failed to save pricing to localStorage:", err);
    }
  }
  return normalized;
}

export async function fetchPricing() {
  const local = getStoredPricing();
  try {
    const res = await fetch(getApiUrl("/pricing"));
    if (res.ok) {
      const data = await res.json();
      if (data?.success && data?.pricing) {
        return saveStoredPricing(data.pricing);
      }
    }
  } catch {
    // Backend offline; fall back to locally stored pricing
  }
  return local;
}

export async function updatePricing({ adultPrice, childPrice }) {
  const payload = {
    adultPrice: Number(adultPrice),
    childPrice: Number(childPrice),
    updatedAt: new Date().toISOString(),
  };

  let saved = saveStoredPricing(payload);
  let syncedToServer = false;

  try {
    const res = await fetch(getApiUrl("/pricing"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        adultPrice: saved.adultPrice,
        childPrice: saved.childPrice,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.success && data?.pricing) {
        saved = saveStoredPricing(data.pricing);
        syncedToServer = true;
      }
    }
  } catch {
    // Backend offline; localStorage still holds the updated pricing
  }

  return { pricing: saved, syncedToServer };
}
