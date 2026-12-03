import assert from "node:assert/strict";
import test from "node:test";
import { searchBlog, whatIsKidsit, getPricing, getAppLinks, contact, MAX_SEARCH_RESULTS } from "./agent-tools";

test("searchBlog: finds a known Hebrew post by keyword and caps results", () => {
  const hits = searchBlog("זעם", "he");
  assert.ok(hits.length > 0);
  assert.ok(hits.every((h) => h.url.startsWith("https://kidsit.ai/he/blog/")));
  assert.ok(hits.length <= MAX_SEARCH_RESULTS);
});

test("searchBlog: finds a known English post by keyword", () => {
  const hits = searchBlog("meltdown", "en");
  assert.ok(hits.some((h) => h.url.includes("screen-time-meltdown")));
});

test("searchBlog: empty query returns recent posts, not an error", () => {
  const hits = searchBlog("", "en");
  assert.ok(hits.length > 0);
});

test("searchBlog: no match returns an empty array", () => {
  const hits = searchBlog("zzzzznonexistentqueryzzzzz", "en");
  assert.deepEqual(hits, []);
});

test("whatIsKidsit / getPricing / getAppLinks / contact: read-only facts, no paid API fields", () => {
  const info = whatIsKidsit();
  assert.ok(info.summary.length > 20);
  const pricing = getPricing();
  assert.equal(pricing.plans.length, 2);
  assert.ok(!JSON.stringify(pricing).match(/trial/i));
  const links = getAppLinks();
  assert.match(links.appStore, /^https:\/\/apps\.apple\.com\//);
  assert.match(links.googlePlay, /^https:\/\/play\.google\.com\//);
  const c = contact();
  assert.match(c.email, /@kidsit\.ai$/);
});
