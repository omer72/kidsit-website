import assert from "node:assert/strict";
import test from "node:test";
import { FUNNEL_STEPS } from "../funnel/constants";
import { FUNNEL_PROVIDER, FUNNEL_STEP_LABELS, buildFunnelData } from "./funnel";
import { EXTRA_PROVIDERS, STATS_PROVIDERS, providerById, runProvider } from "./providers";

const NOW = new Date("2026-11-11T12:00:00Z");

test("no DATABASE_URL → not connected, and the provider is registered first", async () => {
  assert.deepEqual(await runProvider(FUNNEL_PROVIDER, {}), { state: "not_connected", missing: ["DATABASE_URL"] });
  assert.equal(STATS_PROVIDERS[0], FUNNEL_PROVIDER);
  assert.equal(providerById("funnel"), FUNNEL_PROVIDER);
  assert.ok(!EXTRA_PROVIDERS.includes(FUNNEL_PROVIDER));
});

test("no rows → zeros and dashes, never invented numbers", () => {
  const d = buildFunnelData([], NOW);
  assert.equal(d.fetchedAt, NOW.toISOString());
  assert.deepEqual(d.totals.map((t) => t.value), ["0", "0", "0", "0"]);
  assert.equal(d.tables[0].rows.length, FUNNEL_STEPS.length);
  assert.deepEqual(d.tables[0].rows[0], [FUNNEL_STEP_LABELS.onboarding_done, "0", "—", "0", "0"]);
  assert.deepEqual(d.tables[1].rows, []);
  assert.deepEqual(d.tables[2].rows, []);
  assert.deepEqual(d.tables[3].rows, []);
  assert.deepEqual(d.tables[4].rows, []);
  assert.equal(d.tables.length, 5);
});

test("steps are summed across platforms and sources, with a share of the first step", () => {
  const d = buildFunnelData(
    [
      { step: "onboarding_done", platform: "ios", source: "", app_version: "", n: 20 },
      { step: "onboarding_done", platform: "android", source: "google-play", app_version: "", n: 12 },
      { step: "onboarding_done", platform: "android", source: "kidsit.ai", app_version: "", n: 8 },
      { step: "answer_received", platform: "ios", source: "", app_version: "", n: 9 },
      { step: "answer_received", platform: "android", source: "kidsit.ai", app_version: "", n: 6 },
      { step: "answer_received", platform: "android", source: "google-play", app_version: "", n: 5 },
      { step: "purchase", platform: "android", source: "kidsit.ai", app_version: "", n: 2 },
      { step: "not_a_step", platform: "ios", source: "", app_version: "", n: 99 },
      { step: "purchase", platform: "ios", source: "", app_version: "", n: -4 },
    ],
    NOW,
  );
  assert.deepEqual(d.totals.map((t) => t.value), ["40", "20", "0", "2"]);
  const byLabel = new Map(d.tables[0].rows.map((r) => [r[0], r.slice(1)]));
  assert.deepEqual(byLabel.get(FUNNEL_STEP_LABELS.onboarding_done), ["40", "100%", "20", "20"]);
  assert.deepEqual(byLabel.get(FUNNEL_STEP_LABELS.answer_received), ["20", "50%", "9", "11"]);
  assert.deepEqual(byLabel.get(FUNNEL_STEP_LABELS.purchase), ["2", "5%", "0", "2"]);
  assert.deepEqual(d.tables[2].rows, [
    ["(לא ידוע)", "20", "9", "0"],
    ["google-play", "12", "5", "0"],
    ["kidsit.ai", "8", "6", "2"],
  ]);
});

test("trial offer steps sit next to the paywall, and the free reminder sits with answer usage", () => {
  const d = buildFunnelData(
    [
      { step: "onboarding_done", platform: "ios", source: "", app_version: "", n: 10 },
      { step: "answer_received", platform: "ios", source: "", app_version: "", n: 8 },
      { step: "free_reminder_shown", platform: "android", source: "", app_version: "", n: 4 },
      { step: "trial_offer_shown", platform: "ios", source: "", app_version: "", n: 6 },
      { step: "trial_offer_accepted", platform: "ios", source: "", app_version: "", n: 2 },
      { step: "trial_offer_dismissed", platform: "android", source: "", app_version: "", n: 3 },
    ],
    NOW,
  );
  const labels = d.tables[0].rows.map((r) => r[0]);
  const at = (step: keyof typeof FUNNEL_STEP_LABELS) => labels.indexOf(FUNNEL_STEP_LABELS[step]);
  assert.ok(at("moment_rated") < at("free_reminder_shown") && at("free_reminder_shown") < at("trial_offer_shown"));
  assert.ok(at("trial_offer_shown") < at("trial_offer_accepted") && at("trial_offer_accepted") < at("trial_offer_dismissed"));
  assert.equal(at("trial_offer_dismissed") + 1, at("paywall_shown"));
  const byLabel = new Map(d.tables[0].rows.map((r) => [r[0], r.slice(1)]));
  assert.deepEqual(byLabel.get(FUNNEL_STEP_LABELS.free_reminder_shown), ["4", "40%", "0", "4"]);
  assert.deepEqual(byLabel.get(FUNNEL_STEP_LABELS.trial_offer_shown), ["6", "60%", "6", "0"]);
  assert.deepEqual(byLabel.get(FUNNEL_STEP_LABELS.trial_offer_accepted), ["2", "20%", "2", "0"]);
  assert.deepEqual(byLabel.get(FUNNEL_STEP_LABELS.trial_offer_dismissed), ["3", "30%", "0", "3"]);

  const versioned = buildFunnelData(
    [
      { step: "onboarding_done", platform: "ios", source: "", app_version: "1.0.19", n: 10 },
      { step: "free_reminder_shown", platform: "ios", source: "", app_version: "1.0.19", n: 4 },
      { step: "trial_offer_shown", platform: "ios", source: "", app_version: "1.0.19", n: 6 },
    ],
    NOW,
  );
  const versionLabels = versioned.tables[1].rows.map((r) => r[0]);
  const versionAt = (step: keyof typeof FUNNEL_STEP_LABELS) => versionLabels.indexOf(FUNNEL_STEP_LABELS[step]);
  assert.ok(versionAt("answer_received") < versionAt("free_reminder_shown") && versionAt("free_reminder_shown") < versionAt("trial_offer_shown"));
  assert.equal(versionAt("trial_offer_dismissed") + 1, versionAt("paywall_shown"));
});

test("review_requested has its own row and label", () => {
  const d = buildFunnelData(
    [
      { step: "onboarding_done", platform: "ios", source: "", app_version: "", n: 10 },
      { step: "review_requested", platform: "ios", source: "", app_version: "", n: 3 },
      { step: "review_requested", platform: "android", source: "", app_version: "", n: 1 },
    ],
    NOW,
  );
  const byLabel = new Map(d.tables[0].rows.map((r) => [r[0], r.slice(1)]));
  assert.deepEqual(byLabel.get(FUNNEL_STEP_LABELS.review_requested), ["4", "40%", "3", "1"]);
});

test("paywall entry table: counts per entry, and the rest of paywall_shown shown as not reported", () => {
  const d = buildFunnelData(
    [
      { step: "paywall_shown", platform: "ios", source: "", app_version: "", n: 10 },
      { step: "paywall_shown", platform: "android", source: "kidsit.ai", app_version: "", n: 6 },
    ],
    NOW,
    [
      { entry: "first_moment", platform: "ios", app_version: "", n: 5 },
      { entry: "first_moment", platform: "android", app_version: "", n: 2 },
      { entry: "settings", platform: "ios", app_version: "", n: 1 },
      { entry: "unknown_entry", platform: "ios", app_version: "", n: 50 },
      { entry: "add_child", platform: "ios", app_version: "", n: -3 },
    ],
  );
  const t = d.tables[3];
  assert.equal(t.title, "מאיפה נפתח מסך המנוי");
  assert.deepEqual(t.rows, [
    ["אחרי הרגע הראשון", "7", "5", "2"],
    ["מההגדרות", "1", "1", "0"],
    ["(לא דווח, גרסה ישנה)", "8", "4", "4"],
  ]);
});

test("paywall entry table is empty until a version that sends entry reports, and the other tables are unchanged", () => {
  const rows = [{ step: "paywall_shown", platform: "ios", source: "", app_version: "", n: 4 }];
  const without = buildFunnelData(rows, NOW);
  const withEmpty = buildFunnelData(rows, NOW, []);
  assert.deepEqual(without.tables[3].rows, []);
  assert.deepEqual(withEmpty, without);
  assert.equal(without.tables.length, 5);
  assert.deepEqual(
    without.tables.filter((_, i) => i !== 3 && i !== 4),
    buildFunnelData(rows, NOW, [{ entry: "settings", platform: "ios", app_version: "", n: 1 }]).tables.filter((_, i) => i !== 3 && i !== 4),
  );
});

test("funnel by app version: newest versions first, each column a share of its own onboarding count", () => {
  const d = buildFunnelData(
    [
      { step: "onboarding_done", platform: "ios", source: "", app_version: "1.0.14", n: 100 },
      { step: "answer_received", platform: "ios", source: "", app_version: "1.0.14", n: 80 },
      { step: "onboarding_done", platform: "android", source: "", app_version: "1.0.13", n: 50 },
      { step: "answer_received", platform: "android", source: "", app_version: "1.0.13", n: 10 },
      { step: "onboarding_done", platform: "android", source: "", app_version: "", n: 7 },
    ],
    NOW,
  );
  const t = d.tables[1];
  assert.equal(t.title, "משפך לפי גרסת אפליקציה");
  assert.deepEqual(t.columns, ["שלב", "1.0.14", "1.0.13", "לא ידוע"]);
  const byLabel = new Map(t.rows.map((r) => [r[0], r.slice(1)]));
  assert.deepEqual(byLabel.get(FUNNEL_STEP_LABELS.onboarding_done), ["100%", "100%", "100%"]);
  assert.deepEqual(byLabel.get(FUNNEL_STEP_LABELS.answer_received), ["80%", "20%", "0%"]);
});

test("funnel by app version: more than 4 versions group the oldest as 'Older'", () => {
  const d = buildFunnelData(
    [
      { step: "onboarding_done", platform: "ios", source: "", app_version: "1.5.0", n: 1 },
      { step: "onboarding_done", platform: "ios", source: "", app_version: "1.4.0", n: 1 },
      { step: "onboarding_done", platform: "ios", source: "", app_version: "1.3.0", n: 1 },
      { step: "onboarding_done", platform: "ios", source: "", app_version: "1.2.0", n: 1 },
      { step: "onboarding_done", platform: "ios", source: "", app_version: "1.1.0", n: 2 },
      { step: "onboarding_done", platform: "ios", source: "", app_version: "1.0.0", n: 3 },
    ],
    NOW,
  );
  const t = d.tables[1];
  assert.deepEqual(t.columns, ["שלב", "1.5.0", "1.4.0", "1.3.0", "1.2.0", "גרסאות ישנות יותר"]);
  const row = t.rows.find((r) => r[0] === FUNNEL_STEP_LABELS.onboarding_done)!;
  assert.deepEqual(row.slice(1), ["100%", "100%", "100%", "100%", "100%"]);
});

test("funnel by app version: no app_version data at all → empty table", () => {
  const d = buildFunnelData([{ step: "onboarding_done", platform: "ios", source: "", app_version: "", n: 0 }], NOW);
  assert.deepEqual(d.tables[1].rows, []);
});

test("paywall entry by app version: split like the main table, with its own not-reported row", () => {
  const d = buildFunnelData(
    [
      { step: "paywall_shown", platform: "ios", source: "", app_version: "1.0.14", n: 10 },
      { step: "paywall_shown", platform: "android", source: "", app_version: "1.0.13", n: 6 },
    ],
    NOW,
    [
      { entry: "first_moment", platform: "ios", app_version: "1.0.14", n: 6 },
      { entry: "settings", platform: "android", app_version: "1.0.13", n: 6 },
    ],
  );
  const t = d.tables[4];
  assert.equal(t.title, "מאיפה נפתח מסך המנוי, לפי גרסה");
  assert.deepEqual(t.columns, ["נקודת כניסה", "1.0.14", "1.0.13"]);
  assert.deepEqual(t.rows, [
    ["אחרי הרגע הראשון", "6", "0"],
    ["מההגדרות", "0", "6"],
    ["(לא דווח, גרסה ישנה)", "4", "0"],
  ]);
});
