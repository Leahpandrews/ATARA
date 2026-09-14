// Shared product catalog for ATARA Plus subscriptions.
// Single source of truth used by create-checkout so prices are resolved SERVER-SIDE
// (the client only sends a productId; the authoritative price lives here).

export interface PlusProduct {
  name: string;
  price: string; // major units, e.g. "7.99"
  currency: string;
  subscription: {
    frequency: "MONTH" | "YEAR";
    title: string;
    description: string;
  };
}

export const PRODUCTS: Record<string, PlusProduct> = {
  plus_monthly: {
    name: "ATARA Plus — Monthly",
    price: "7.99",
    currency: "USD",
    subscription: {
      frequency: "MONTH",
      title: "ATARA Plus Monthly",
      description: "Unlimited AI thoughts, voice, reviews, and smart search — billed monthly.",
    },
  },
  plus_yearly: {
    name: "ATARA Plus — Yearly",
    price: "69.99",
    currency: "USD",
    subscription: {
      frequency: "YEAR",
      title: "ATARA Plus Yearly",
      description: "Unlimited AI thoughts, voice, reviews, and smart search — billed annually.",
    },
  },
};