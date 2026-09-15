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
      description: "Generous AI allowances for thoughts, voice, reviews, and smart search — billed monthly.",
    },
  },
  plus_yearly: {
    name: "ATARA Plus — Yearly",
    price: "69.99",
    currency: "USD",
    subscription: {
      frequency: "YEAR",
      title: "ATARA Plus Yearly",
      description: "Generous AI allowances for thoughts, voice, reviews, and smart search — billed annually.",
    },
  },
  premium_monthly: {
    name: "ATARA Premium — Monthly",
    price: "14.99",
    currency: "USD",
    subscription: {
      frequency: "MONTH",
      title: "ATARA Premium Monthly",
      description: "Unlimited AI thoughts, voice, photos, reviews, and smart search — billed monthly.",
    },
  },
  premium_yearly: {
    name: "ATARA Premium — Yearly",
    price: "139.99",
    currency: "USD",
    subscription: {
      frequency: "YEAR",
      title: "ATARA Premium Yearly",
      description: "Unlimited AI thoughts, voice, photos, reviews, and smart search — billed annually.",
    },
  },
};