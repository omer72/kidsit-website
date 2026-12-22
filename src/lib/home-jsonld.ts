import {
  APP_STORE_URL,
  PLAY_STORE_URL,
  SUPPORT_EMAIL,
  type FaqItem,
  type Lang,
} from "@/dictionaries";

const SITE = "https://kidsit.ai";
export const ORGANIZATION_ID = `${SITE}/#organization`;
export const WEBSITE_ID = `${SITE}/#website`;
export const APP_ID = `${SITE}/#app`;
export const APP_LOGO_URL = `${SITE}/icon-512.png`;
export const APP_SCREENSHOTS = [`${SITE}/app-response.png`, `${SITE}/app-history.png`] as const;

/** Verified prices only. Hebrew includes Google Play Israel and App Store Israel (₪34.90 / ₪199.90, verified 2026-12-03). */
export const HOME_OFFER_PRICES = {
  freeIls: { price: "0", priceCurrency: "ILS" },
  freeUsd: { price: "0", priceCurrency: "USD" },
  playIlMonthly: { price: "34.90", priceCurrency: "ILS" },
  playIlYearly: { price: "199.90", priceCurrency: "ILS" },
  appleIlMonthly: { price: "34.90", priceCurrency: "ILS" },
  appleIlYearly: { price: "199.90", priceCurrency: "ILS" },
  appleUsdMonthly: { price: "9.99", priceCurrency: "USD" },
  appleUsdYearly: { price: "59.99", priceCurrency: "USD" },
  playUsMonthly: { price: "9.99", priceCurrency: "USD" },
  playUsYearly: { price: "59.00", priceCurrency: "USD" },
} as const;

export const HOME_APP_DESCRIPTION: Record<Lang, string> = {
  he: "Kidsit AI היא אפליקציית AI לרגעים הקשים עם הילד: מספרים בקול מה קרה ומקבלים תוכנית קצרה עם משפטים מדויקים. היא לא טיפול, לא ייעוץ רפואי ולא תחליף לאיש מקצוע.",
  en: "Kidsit AI is an AI app for hard parenting moments: say what happened and get a short plan with words you can say, in about 10 seconds. It is not therapy, not medical advice and not a human coach.",
};

type UnitCode = "MON" | "ANN";

function unitPrice(price: string, priceCurrency: string, unitCode: UnitCode) {
  return {
    "@type": "UnitPriceSpecification",
    price,
    priceCurrency,
    billingDuration: 1,
    unitCode,
  };
}

function paidOffer(name: string, url: string, price: string, priceCurrency: string, unitCode: UnitCode) {
  return {
    "@type": "Offer",
    name,
    url,
    price,
    priceCurrency,
    priceSpecification: unitPrice(price, priceCurrency, unitCode),
  };
}

function homeOffers(lang: Lang) {
  const p = HOME_OFFER_PRICES;
  if (lang === "he") {
    return [
      {
        "@type": "Offer",
        name: "Free",
        description: "חינם לילד אחד, ללא הגבלת זמן (כולל מענה והיסטוריה), בלי חשבון",
        ...p.freeIls,
      },
      paidOffer("Premium monthly (Google Play, Israel)", PLAY_STORE_URL, p.playIlMonthly.price, p.playIlMonthly.priceCurrency, "MON"),
      paidOffer("Premium yearly (Google Play, Israel)", PLAY_STORE_URL, p.playIlYearly.price, p.playIlYearly.priceCurrency, "ANN"),
      paidOffer("Premium monthly (App Store, Israel)", APP_STORE_URL, p.appleIlMonthly.price, p.appleIlMonthly.priceCurrency, "MON"),
      paidOffer("Premium yearly (App Store, Israel)", APP_STORE_URL, p.appleIlYearly.price, p.appleIlYearly.priceCurrency, "ANN"),
    ];
  }
  return [
    {
      "@type": "Offer",
      name: "Free",
      description: "Free for one child, with no time limit (unlimited guidance and history), no account",
      ...p.freeUsd,
    },
    paidOffer("Premium monthly (App Store)", APP_STORE_URL, p.appleUsdMonthly.price, p.appleUsdMonthly.priceCurrency, "MON"),
    paidOffer("Premium yearly (App Store)", APP_STORE_URL, p.appleUsdYearly.price, p.appleUsdYearly.priceCurrency, "ANN"),
    paidOffer("Premium monthly (Google Play, US)", PLAY_STORE_URL, p.playUsMonthly.price, p.playUsMonthly.priceCurrency, "MON"),
    paidOffer("Premium yearly (Google Play, US)", PLAY_STORE_URL, p.playUsYearly.price, p.playUsYearly.priceCurrency, "ANN"),
  ];
}

function organization() {
  return {
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: "Kidsit AI",
    alternateName: "Kidsit",
    url: SITE,
    sameAs: [APP_STORE_URL, PLAY_STORE_URL],
    logo: {
      "@type": "ImageObject",
      url: APP_LOGO_URL,
      width: 512,
      height: 512,
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: SUPPORT_EMAIL,
      availableLanguage: ["he", "en"],
    },
  };
}

function website(lang: Lang) {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: "Kidsit AI",
    alternateName: ["Kidsit", "kidsit.ai"],
    url: `${SITE}/${lang}`,
    inLanguage: lang,
    publisher: { "@id": ORGANIZATION_ID },
  };
}

function mobileApplication(lang: Lang) {
  return {
    "@type": "MobileApplication",
    "@id": APP_ID,
    name: "Kidsit AI",
    alternateName: "Kidsit",
    url: `${SITE}/${lang}`,
    description: HOME_APP_DESCRIPTION[lang],
    applicationCategory: "LifestyleApplication",
    operatingSystem: "iOS, Android",
    inLanguage: ["en", "he"],
    installUrl: [APP_STORE_URL, PLAY_STORE_URL],
    publisher: { "@id": ORGANIZATION_ID },
    screenshot: [...APP_SCREENSHOTS],
    offers: homeOffers(lang),
  };
}

/** FAQPage stays the homepage FAQ, mapped the same way as before this change. */
function faqPage(faqItems: FaqItem[]) {
  return {
    "@type": "FAQPage",
    mainEntity: faqItems.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function homeJsonLd(lang: Lang, faqItems: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@graph": [organization(), website(lang), mobileApplication(lang), faqPage(faqItems)],
  };
}
