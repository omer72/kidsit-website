import assert from "node:assert/strict";
import test from "node:test";
import { appStoreId } from "./store-links";
import {
  APP_STORE_IL_LISTING,
  EN_JSONLD_OFFERS,
  HE_JSONLD_OFFERS,
  PREMIUM_PRICE,
} from "./premium-prices";

test("App Store IL listing URL uses the repo appStoreId", () => {
  assert.equal(appStoreId(), "6769443099");
  assert.equal(
    APP_STORE_IL_LISTING,
    `https://apps.apple.com/il/app/parent-coach-ai-kidsit/id${appStoreId()}`,
  );
});

test("Hebrew premium prices: Play IL and verified App Store IL, labeled in JSON-LD per store", () => {
  assert.equal(PREMIUM_PRICE.he.play.monthly, "₪34.90");
  assert.equal(PREMIUM_PRICE.he.play.yearly, "₪199.90");
  assert.equal(PREMIUM_PRICE.he.appStore.monthly, "₪34.90");
  assert.equal(PREMIUM_PRICE.he.appStore.yearly, "₪199.90");
  assert.equal(PREMIUM_PRICE.en.monthly, "$9.99");
  assert.equal(PREMIUM_PRICE.en.yearly, "$59.99");

  const heByName = Object.fromEntries(HE_JSONLD_OFFERS.map((o) => [o.name, o]));
  assert.deepEqual(heByName["Free"], { "@type": "Offer", price: "0", priceCurrency: "ILS", name: "Free" });
  assert.equal(heByName["Premium yearly (Google Play, Israel)"].price, "199.90");
  assert.equal(heByName["Premium monthly (Google Play, Israel)"].price, "34.90");
  assert.equal(heByName["Premium yearly (App Store, Israel)"].price, "199.90");
  assert.equal(heByName["Premium monthly (App Store, Israel)"].price, "34.90");
  for (const offer of HE_JSONLD_OFFERS) {
    assert.equal(offer["@type"], "Offer");
    assert.equal(offer.priceCurrency, "ILS");
    assert.doesNotMatch(JSON.stringify(offer), /rating|trial|ניסיון/i);
  }
  assert.equal(HE_JSONLD_OFFERS.length, 5);

  assert.deepEqual(
    EN_JSONLD_OFFERS.map((o) => [o.name, o.price, o.priceCurrency]),
    [
      ["Free", "0", "USD"],
      ["Premium yearly", "59.99", "USD"],
      ["Premium monthly", "9.99", "USD"],
    ],
  );
});
