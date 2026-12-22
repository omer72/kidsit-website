/**
 * Public store prices shown on the site.
 *
 * Hebrew App Store Israel amounts were verified on 2026-12-03 from the
 * in-app purchase list on the public App Store Israel listing
 * https://apps.apple.com/il/app/parent-coach-ai-kidsit/id6769443099
 * (app id from appStoreId()):
 *   Kidsit AI Premium Monthly  ₪34.90
 *   Kidsit AI Premium Yearly   ₪199.90
 * Google Play Israel was set to the same amounts on 2026-12-23 (Play Console
 * base-plan prices, read back from the Play Developer API). English shows the US list prices.
 *
 * No ratings and no trial are attached to these offers.
 */
export const APP_STORE_IL_LISTING =
  "https://apps.apple.com/il/app/parent-coach-ai-kidsit/id6769443099";

export const PREMIUM_PRICE = {
  en: { monthly: "$9.99", yearly: "$59.99" },
  he: {
    play: { monthly: "₪34.90", yearly: "₪199.90" },
    appStore: { monthly: "₪34.90", yearly: "₪199.90" },
  },
} as const;

export type BillingPeriod = "monthly" | "yearly";

/** Hebrew MobileApplication offers: one Free offer plus a labeled offer per store and period. */
export const HE_JSONLD_OFFERS = [
  { "@type": "Offer" as const, price: "0", priceCurrency: "ILS", name: "Free" },
  {
    "@type": "Offer" as const,
    price: "199.90",
    priceCurrency: "ILS",
    name: "Premium yearly (Google Play, Israel)",
  },
  {
    "@type": "Offer" as const,
    price: "34.90",
    priceCurrency: "ILS",
    name: "Premium monthly (Google Play, Israel)",
  },
  {
    "@type": "Offer" as const,
    price: "199.90",
    priceCurrency: "ILS",
    name: "Premium yearly (App Store, Israel)",
  },
  {
    "@type": "Offer" as const,
    price: "34.90",
    priceCurrency: "ILS",
    name: "Premium monthly (App Store, Israel)",
  },
];

export const EN_JSONLD_OFFERS = [
  { "@type": "Offer" as const, price: "0", priceCurrency: "USD", name: "Free" },
  { "@type": "Offer" as const, price: "59.99", priceCurrency: "USD", name: "Premium yearly" },
  { "@type": "Offer" as const, price: "9.99", priceCurrency: "USD", name: "Premium monthly" },
];
