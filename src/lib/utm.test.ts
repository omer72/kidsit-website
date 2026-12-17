import assert from "node:assert/strict";
import test from "node:test";
import { APP_STORE_CT_MAX } from "./store-links";
import { appStoreCt, buildCampaignLink, validateCampaignLink, UTM_SOURCES, UTM_TOKEN_RE } from "./utm";

const ok = {
  lang: "he" as const,
  page: "yeled-mitparek-bematanot",
  source: "instagram",
  medium: "social",
  campaign: "2612-gift-meltdown",
  content: "he-reel-01",
};

test("the documented example link", () => {
  assert.equal(
    buildCampaignLink(ok),
    "https://kidsit.ai/app?l=he&p=yeled-mitparek-bematanot&utm_source=instagram&utm_medium=social&utm_campaign=2612-gift-meltdown&utm_content=he-reel-01&ct=instagram-2612-gift-meltdown",
  );
});

test("every source in the template is a valid funnel source token", () => {
  for (const s of UTM_SOURCES) assert.match(s, UTM_TOKEN_RE, s);
});

test("ct is <source>-<campaign>, at most 40 characters, no trailing separator", () => {
  assert.equal(appStoreCt("whatsapp", "2612-groups"), "whatsapp-2612-groups");
  const long = appStoreCt("newsletter", "2612-a-very-long-topic-name-that-goes-on-and-on");
  assert.ok(long.length <= APP_STORE_CT_MAX);
  assert.doesNotMatch(long, /[-._]$/);
});

test("partner sources are allowed, anything else outside the template is not", () => {
  assert.deepEqual(validateCampaignLink({ ...ok, source: "partner-gan-shalom" }), []);
  const issues = validateCampaignLink({ ...ok, source: "Instagram", medium: "post", campaign: "gift", content: "reel1" });
  assert.deepEqual(issues.map((i) => i.field).sort(), ["campaign", "content", "medium", "source"]);
  assert.throws(() => buildCampaignLink({ ...ok, campaign: "Gift Meltdown" }), /campaign:expected_yymm-topic/);
});

test("content is <lang>-<format>-<nn>", () => {
  for (const content of ["en-post-03", "he-group-02", "en-story_card-12"]) assert.deepEqual(validateCampaignLink({ ...ok, content }), [], content);
  for (const content of ["fr-post-01", "he-post-1", "he--01"]) assert.equal(validateCampaignLink({ ...ok, content }).length, 1, content);
});
