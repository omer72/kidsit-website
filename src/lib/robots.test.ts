import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { GET as robotsRoute } from "../app/robots.txt/route";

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

async function robotsText(): Promise<string> {
  return robotsRoute().text();
}

function groupsOf(text: string): Map<string, { allow: string[]; disallow: string[] }> {
  const groups = new Map<string, { allow: string[]; disallow: string[] }>();
  let current: string | null = null;
  for (const line of text.split("\n")) {
    const ua = /^User-agent:\s*(.+)$/.exec(line);
    if (ua) {
      current = ua[1].trim();
      groups.set(current, { allow: [], disallow: [] });
      continue;
    }
    if (!current) continue;
    const allow = /^Allow:\s*(.+)$/.exec(line);
    if (allow) groups.get(current)!.allow.push(allow[1].trim());
    const disallow = /^Disallow:\s*(.+)$/.exec(line);
    if (disallow) groups.get(current)!.disallow.push(disallow[1].trim());
  }
  return groups;
}

test("robots: * and each AI crawler allow / and repeat the existing disallows; sitemap present, no unknown directives", async () => {
  const text = await robotsText();
  assert.match(text, /^Sitemap: https:\/\/kidsit\.ai\/sitemap\.xml$/m);
  assert.doesNotMatch(text, /schemamap/i);
  // Every non-empty, non-comment line is a directive robots.txt parsers know.
  const known = /^(User-agent|Allow|Disallow|Sitemap):\s*\S/i;
  for (const line of text.split("\n")) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    assert.match(line, known, "unknown robots.txt directive: " + line);
  }
  const groups = groupsOf(text);
  assert.ok(groups.has("*"));
  for (const ua of ["*", ...AI_USER_AGENTS]) {
    const g = groups.get(ua);
    assert.ok(g, `missing User-agent: ${ua}`);
    assert.deepEqual(g!.allow, ["/"]);
    assert.deepEqual(g!.disallow, ["/admin", "/marketing"]);
  }
  assert.equal(groups.size, 1 + AI_USER_AGENTS.length);
  for (const ua of groups.keys()) {
    assert.doesNotMatch(ua.toLowerCase(), /xai|x-ai|grok/);
  }
});

test("robots: normal search crawlers are not named or blocked", async () => {
  const text = await robotsText();
  const groups = groupsOf(text);
  for (const [ua, g] of groups) {
    assert.doesNotMatch(ua, /Googlebot|Bingbot|DuckDuckBot|Slurp|Yandex|Applebot[^-]|facebookexternalhit/i);
    assert.ok(!g.disallow.includes("/"));
  }
});

test("public/llms.txt is present and every kidsit.ai path is a live route", () => {
  const root = new URL("../../", import.meta.url);
  const text = readFileSync(new URL("public/llms.txt", root), "utf8");
  const urls = [...text.matchAll(/\((https:\/\/[^)]+)\)/g)].map((m) => m[1]);
  assert.equal(urls.length, 41);
  const internal = urls.filter((u) => u.startsWith("https://kidsit.ai"));
  assert.ok(internal.includes("https://kidsit.ai/en"));
  assert.ok(internal.includes("https://kidsit.ai/he"));
  assert.ok(internal.includes("https://kidsit.ai/sitemap.xml"));
  const slugs = (lang: string) =>
    new Set(readdirSync(new URL(`content/blog/${lang}`, root)).filter((f) => f.endsWith(".md")).map((f) => f.replace(/\.md$/, "")));
  const he = slugs("he");
  const en = slugs("en");
  const pages = new Set(["about", "editorial-policy", "support", "privacy", "terms"]);
  // Root-level agent surfaces added for Ora agent-readiness: files or dynamic API routes, not [lang] pages.
  const rootAgentPaths = new Set([
    "/agents.md",
    "/pricing.md",
    "/en/llms.txt",
    "/he/llms.txt",
    "/.well-known/ard.json",
    "/.well-known/agent-card.json",
    "/.well-known/mcp/server-card.json",
    "/.well-known/schema-map.xml",
    "/ask",
    "/auth.md",
  ]);
  for (const u of internal) {
    const path = u.slice("https://kidsit.ai".length) || "/";
    if (path === "/sitemap.xml" || path === "/en" || path === "/he" || path === "/en/blog" || path === "/he/blog") continue;
    if (rootAgentPaths.has(path)) continue;
    const post = path.match(/^\/(en|he)\/blog\/([^/]+)$/);
    if (post) {
      assert.ok((post[1] === "he" ? he : en).has(post[2]), u);
      continue;
    }
    const page = path.match(/^\/(en|he)\/([^/]+)$/);
    assert.ok(page && pages.has(page[2]) && existsSync(new URL(`src/app/[lang]/${page[2]}/page.tsx`, root)), u);
  }
});
