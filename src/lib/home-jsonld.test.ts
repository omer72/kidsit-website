import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { APP_STORE_URL, PLAY_STORE_URL, SUPPORT_EMAIL, dictionaries } from "../dictionaries";
import {
  APP_ID,
  APP_LOGO_URL,
  APP_SCREENSHOTS,
  HOME_APP_DESCRIPTION,
  HOME_OFFER_PRICES,
  ORGANIZATION_ID,
  WEBSITE_ID,
  homeJsonLd,
} from "./home-jsonld";

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");

const TITLE = {
  en: "Kidsit AI | Calm guidance for hard parenting moments",
  he: "Kidsit AI | אפליקציית הדרכת הורים לרגעים הקשים, בקול",
} as const;

const META = {
  en: "Kidsit AI is an AI app for hard parenting moments. Say what happened, get a short plan with words to say in about 10 seconds. First 3 answers free.",
  he: "Kidsit AI היא אפליקציית AI לרגעים הקשים עם הילד: מספרים בקול מה קרה ומקבלים תוכנית קצרה עם משפטים מדויקים. 3 תשובות ראשונות בחינם. לא תחליף לאיש מקצוע.",
} as const;

function graphOf(lang: "en" | "he") {
  return homeJsonLd(lang, dictionaries[lang].faq.items);
}

function node(lang: "en" | "he", type: string) {
  const n = graphOf(lang)["@graph"].find((x) => x["@type"] === type);
  assert.ok(n, `missing ${type} on /${lang}`);
  return n;
}

function walk(value: unknown, visit: (obj: Record<string, unknown>) => void) {
  if (Array.isArray(value)) {
    for (const item of value) walk(item, visit);
    return;
  }
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    visit(obj);
    for (const child of Object.values(obj)) walk(child, visit);
  }
}

test("homepage titles are unchanged; meta descriptions match the brief", () => {
  assert.equal(dictionaries.en.meta.title, TITLE.en);
  assert.equal(dictionaries.he.meta.title, TITLE.he);
  assert.equal(dictionaries.en.meta.description, META.en);
  assert.equal(dictionaries.he.meta.description, META.he);
  assert.equal(META.en.length, 147);
  assert.equal(META.he.length, 151);
  const layout = read("src/app/[lang]/layout.tsx");
  assert.match(layout, /title: t\.title/);
  assert.match(layout, /description: t\.description/);
  assert.match(layout, /ogFor\(params\.lang, t\.title, t\.description/);
  const home = read("src/app/[lang]/page.tsx");
  assert.doesNotMatch(home, /\btitle:/);
  assert.doesNotMatch(home, /\bdescription:/);
});

test("page.tsx uses homeJsonLd and keeps a single JSON-LD script; layout has none", () => {
  const home = read("src/app/[lang]/page.tsx");
  assert.match(home, /homeJsonLd\(params\.lang, t\.faq\.items\)/);
  assert.equal(home.split("application/ld+json").length - 1, 1);
  assert.doesNotMatch(read("src/app/[lang]/layout.tsx"), /application\/ld\+json|schema\.org/);
});

test("JSON-LD graph is Organization, WebSite, MobileApplication, then the existing FAQPage", () => {
  for (const lang of ["en", "he"] as const) {
    const ld = graphOf(lang);
    assert.equal(ld["@context"], "https://schema.org");
    assert.deepEqual(
      ld["@graph"].map((n) => n["@type"]),
      ["Organization", "WebSite", "MobileApplication", "FAQPage"],
    );
  }
});

test("FAQPage stays the homepage FAQ and is not a new node", () => {
  for (const lang of ["en", "he"] as const) {
    const faq = node(lang, "FAQPage") as {
      mainEntity: { "@type": string; name: string; acceptedAnswer: { "@type": string; text: string } }[];
    };
    const items = dictionaries[lang].faq.items;
    assert.equal(items.length, 6);
    assert.deepEqual(
      faq.mainEntity,
      items.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    );
  }
});

test("no aggregateRating, review, invented trial, or Naama endorsement", () => {
  for (const lang of ["en", "he"] as const) {
    const raw = JSON.stringify(graphOf(lang));
    assert.doesNotMatch(raw, /aggregateRating/);
    assert.doesNotMatch(raw, /"review"/);
    assert.doesNotMatch(raw, /7-day|7 day|seven-day|7 ימי|ניסיון חינם/i);
    assert.doesNotMatch(raw, /Naama|נעמה/i);
    walk(graphOf(lang), (obj) => {
      assert.equal("aggregateRating" in obj, false);
      assert.equal("review" in obj, false);
      assert.equal("founder" in obj, false);
      assert.equal("softwareVersion" in obj, false);
      // sameAs is allowed only on Organization, and only for the two official store listings.
      if (obj["@type"] !== "Organization") assert.equal("sameAs" in obj, false);
    });
  }
});

test("Organization.sameAs lists exactly the App Store and Google Play listings", () => {
  for (const lang of ["en", "he"] as const) {
    const org = node(lang, "Organization") as { sameAs?: unknown };
    assert.deepEqual(org.sameAs, [APP_STORE_URL, PLAY_STORE_URL]);
  }
});

test("offers use the verified price constants and no other prices", () => {
  const p = HOME_OFFER_PRICES;
  const heOffers = (node("he", "MobileApplication") as { offers: { price: string; priceCurrency: string; name: string; url?: string }[] }).offers;
  const enOffers = (node("en", "MobileApplication") as { offers: { price: string; priceCurrency: string; name: string; url?: string }[] }).offers;

  assert.deepEqual(
    heOffers.map((o) => [o.name, o.price, o.priceCurrency, o.url ?? null]),
    [
      ["Free", p.freeIls.price, p.freeIls.priceCurrency, null],
      ["Premium monthly (Google Play, Israel)", p.playIlMonthly.price, p.playIlMonthly.priceCurrency, PLAY_STORE_URL],
      ["Premium yearly (Google Play, Israel)", p.playIlYearly.price, p.playIlYearly.priceCurrency, PLAY_STORE_URL],
      ["Premium monthly (App Store, Israel)", p.appleIlMonthly.price, p.appleIlMonthly.priceCurrency, APP_STORE_URL],
      ["Premium yearly (App Store, Israel)", p.appleIlYearly.price, p.appleIlYearly.priceCurrency, APP_STORE_URL],
    ],
  );
  assert.equal(p.appleIlMonthly.price, "34.90");
  assert.equal(p.appleIlYearly.price, "199.90");

  assert.deepEqual(
    enOffers.map((o) => [o.name, o.price, o.priceCurrency, o.url ?? null]),
    [
      ["Free", p.freeUsd.price, p.freeUsd.priceCurrency, null],
      ["Premium monthly (App Store)", p.appleUsdMonthly.price, p.appleUsdMonthly.priceCurrency, APP_STORE_URL],
      ["Premium yearly (App Store)", p.appleUsdYearly.price, p.appleUsdYearly.priceCurrency, APP_STORE_URL],
      ["Premium monthly (Google Play, US)", p.playUsMonthly.price, p.playUsMonthly.priceCurrency, PLAY_STORE_URL],
      ["Premium yearly (Google Play, US)", p.playUsYearly.price, p.playUsYearly.priceCurrency, PLAY_STORE_URL],
    ],
  );

  const prices = read("src/lib/premium-prices.ts");
  assert.match(prices, /en: \{ monthly: "\$9\.99", yearly: "\$59\.99" \}/);
  assert.match(prices, /play: \{ monthly: "₪29\.90", yearly: "₪175" \}/);
  assert.match(prices, /appStore: \{ monthly: "₪34\.90", yearly: "₪199\.90" \}/);
  assert.equal(p.appleUsdMonthly.price, "9.99");
  assert.equal(p.appleUsdYearly.price, "59.99");
  assert.equal(p.playIlMonthly.price, "29.90");
  assert.equal(p.playIlYearly.price, "175");
  assert.equal(p.playUsYearly.price, "59.00");
});

test("Organization, WebSite and MobileApplication match the brief and share @id links", () => {
  for (const lang of ["en", "he"] as const) {
    const org = node(lang, "Organization") as Record<string, unknown>;
    assert.equal(org["@id"], ORGANIZATION_ID);
    assert.equal(org.name, "Kidsit AI");
    assert.equal(org.alternateName, "Kidsit");
    assert.equal(org.url, "https://kidsit.ai");
    assert.deepEqual(org.logo, { "@type": "ImageObject", url: APP_LOGO_URL, width: 512, height: 512 });
    assert.deepEqual(org.contactPoint, {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: SUPPORT_EMAIL,
      availableLanguage: ["he", "en"],
    });

    const site = node(lang, "WebSite") as Record<string, unknown>;
    assert.equal(site["@id"], WEBSITE_ID);
    assert.equal(site.url, `https://kidsit.ai/${lang}`);
    assert.equal(site.inLanguage, lang);
    assert.deepEqual(site.publisher, { "@id": ORGANIZATION_ID });
    assert.deepEqual(site.alternateName, ["Kidsit", "kidsit.ai"]);

    const app = node(lang, "MobileApplication") as Record<string, unknown>;
    assert.equal(app["@id"], APP_ID);
    assert.equal(app.description, HOME_APP_DESCRIPTION[lang]);
    assert.equal(app.applicationCategory, "LifestyleApplication");
    assert.equal(app.operatingSystem, "iOS, Android");
    assert.deepEqual(app.inLanguage, ["en", "he"]);
    assert.deepEqual(app.installUrl, [APP_STORE_URL, PLAY_STORE_URL]);
    assert.deepEqual(app.screenshot, [...APP_SCREENSHOTS]);
    assert.deepEqual(app.publisher, { "@id": ORGANIZATION_ID });
    assert.equal("downloadUrl" in app, false);
  }
});

test("serialized JSON-LD has no dangling @id and parses back", () => {
  for (const lang of ["en", "he"] as const) {
    const parsed = JSON.parse(JSON.stringify(graphOf(lang))) as {
      "@graph": { "@id"?: string }[];
    };
    const defined = new Set(parsed["@graph"].map((n) => n["@id"]).filter(Boolean));
    const refs: string[] = [];
    walk(parsed, (obj) => {
      if (Object.keys(obj).length === 1 && typeof obj["@id"] === "string") refs.push(obj["@id"]);
    });
    for (const ref of refs) assert.ok(defined.has(ref), `dangling @id ${ref}`);
  }
});
