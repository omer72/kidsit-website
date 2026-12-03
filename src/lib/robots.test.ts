import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import robots from "../app/robots";

const AI_USER_AGENTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Perplexity-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "Google-Extended",
  "Applebot-Extended",
] as const;

test("robots: * and each AI crawler allow / and repeat the existing disallows; sitemap unchanged", () => {
  const conf = robots();
  assert.equal(conf.sitemap, "https://kidsit.ai/sitemap.xml");
  const rules = Array.isArray(conf.rules) ? conf.rules : [conf.rules];
  assert.equal(rules[0].userAgent, "*");
  const byUa = new Map(rules.map((r) => [r.userAgent, r]));
  for (const ua of ["*", ...AI_USER_AGENTS]) {
    const r = byUa.get(ua);
    assert.ok(r, `missing User-agent: ${ua}`);
    assert.equal(r!.allow, "/");
    assert.deepEqual(r!.disallow, ["/admin", "/marketing"]);
  }
  assert.equal(rules.length, 1 + AI_USER_AGENTS.length);
  // No named xAI/Grok crawler (none is documented); those bots stay on *.
  for (const r of rules) {
    const ua = String(r.userAgent).toLowerCase();
    assert.doesNotMatch(ua, /xai|x-ai|grok/);
  }
});

test("robots: normal search crawlers are not named or blocked; sitemap path unchanged in source", () => {
  const conf = robots();
  const rules = Array.isArray(conf.rules) ? conf.rules : [conf.rules];
  for (const r of rules) {
    const ua = String(r.userAgent);
    assert.doesNotMatch(ua, /Googlebot|Bingbot|DuckDuckBot|Slurp|Yandex|Applebot[^-]|facebookexternalhit/i);
    assert.ok(![r.disallow].flat().includes("/"));
  }
  const src = readFileSync(new URL("../app/robots.ts", import.meta.url), "utf8");
  assert.match(src, /sitemap: "https:\/\/kidsit\.ai\/sitemap\.xml"/);
});

test("public/llms.txt is present and every kidsit.ai path is a live route", () => {
  const root = new URL("../../", import.meta.url);
  const text = readFileSync(new URL("public/llms.txt", root), "utf8");
  const urls = [...text.matchAll(/\((https:\/\/[^)]+)\)/g)].map((m) => m[1]);
  assert.equal(urls.length, 29);
  const internal = urls.filter((u) => u.startsWith("https://kidsit.ai"));
  assert.ok(internal.includes("https://kidsit.ai/en"));
  assert.ok(internal.includes("https://kidsit.ai/he"));
  assert.ok(internal.includes("https://kidsit.ai/sitemap.xml"));
  const slugs = (lang: string) =>
    new Set(readdirSync(new URL(`content/blog/${lang}`, root)).filter((f) => f.endsWith(".md")).map((f) => f.replace(/\.md$/, "")));
  const he = slugs("he");
  const en = slugs("en");
  const pages = new Set(["about", "editorial-policy", "support", "privacy", "terms"]);
  for (const u of internal) {
    const path = u.slice("https://kidsit.ai".length) || "/";
    if (path === "/sitemap.xml" || path === "/en" || path === "/he" || path === "/en/blog" || path === "/he/blog") continue;
    const post = path.match(/^\/(en|he)\/blog\/([^/]+)$/);
    if (post) {
      assert.ok((post[1] === "he" ? he : en).has(post[2]), u);
      continue;
    }
    const page = path.match(/^\/(en|he)\/([^/]+)$/);
    assert.ok(page && pages.has(page[2]) && existsSync(new URL(`src/app/[lang]/${page[2]}/page.tsx`, root)), u);
  }
});
