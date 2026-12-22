import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getPost } from "./blog";
import { BlogTldr } from "@/components/blog-tldr";
import type { Lang } from "@/dictionaries";

const root = join(process.cwd(), "content/blog");
const LANGS: Lang[] = ["he", "en"];

function posts(lang: Lang): string[] {
  return readdirSync(join(root, lang))
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.replace(/\.md$/, ""));
}

/** Links allowed in a post body: Kidsit home, /app, the blog index, support mailto, the stores, and ERAN. */
function allowed(url: string): boolean {
  const u = url.replace(/&amp;/g, "&");
  if (u.startsWith("mailto:")) return true;
  if (/^https:\/\/(apps\.apple\.com|play\.google\.com)\//.test(u)) return true;
  if (/^https:\/\/(www\.)?eran\.org\.il(\/|$)/.test(u)) return true;
  if (/^(https:\/\/(www\.)?kidsit\.ai)?\/app(\?.*)?$/.test(u)) return true;
  return /^(https:\/\/(www\.)?kidsit\.ai)?\/(he|en)\/?$/.test(u) || /^(https:\/\/(www\.)?kidsit\.ai)?\/(he|en)\/blog\/?$/.test(u) || /^\/(he|en)?$/.test(u);
}

function bodyLinks(body: string): string[] {
  const out: string[] = [];
  for (const m of body.matchAll(/(?<!!)\[[^\]]*\]\(([^)\s]+)\)/g)) out.push(m[1]);
  for (const m of body.matchAll(/<a\b[^>]*href="([^"]+)"/g)) out.push(m[1]);
  return out;
}

test("there are 38 blog posts (26 HE + 12 EN)", () => {
  assert.equal(posts("he").length, 26);
  assert.equal(posts("en").length, 12);
});

test("no post body links to another blog post or to a disallowed external site", () => {
  for (const lang of LANGS) {
    for (const slug of posts(lang)) {
      const post = getPost(slug, lang);
      assert.ok(post, slug);
      const raw = readFileSync(join(root, lang, slug + ".md"), "utf8");
      const body = raw.slice(raw.indexOf("\n---", 3) + 4);
      for (const url of [...bodyLinks(body), ...bodyLinks(post.html)]) {
        assert.ok(allowed(url), lang + "/" + slug + " has a disallowed body link: " + url);
      }
    }
  }
});

test("every post still links to the Kidsit homepage (#107)", () => {
  for (const lang of LANGS) {
    for (const slug of posts(lang)) {
      const post = getPost(slug, lang)!;
      assert.match(post.bodyMd, new RegExp("\\]\\((https://kidsit\\.ai)?/" + lang + "\\)"), lang + "/" + slug);
    }
  }
});

test("every post has a tldr of 2–3 short plain lines in its own language", () => {
  for (const lang of LANGS) {
    for (const slug of posts(lang)) {
      const post = getPost(slug, lang)!;
      assert.ok(post.tldr.length >= 2 && post.tldr.length <= 3, lang + "/" + slug + " tldr lines: " + post.tldr.length);
      for (const line of post.tldr) {
        assert.ok(line.length <= 160, lang + "/" + slug + " tldr line too long: " + line);
        assert.ok(!/\]\(|https?:\/\/|<a\b/.test(line), lang + "/" + slug + " tldr has a link: " + line);
        const hebrew = /[\u0590-\u05FF]/.test(line);
        assert.equal(hebrew, lang === "he", lang + "/" + slug + " tldr language: " + line);
      }
    }
  }
});

test("the tldr box renders the label and each line as a list item, with no heading and no link", () => {
  for (const lang of LANGS) {
    for (const slug of posts(lang)) {
      const post = getPost(slug, lang)!;
      const html = renderToStaticMarkup(createElement(BlogTldr, { lines: post.tldr, lang }));
      assert.match(html, /data-blog-tldr/);
      assert.ok(html.includes(lang === "he" ? "העיקר בקצרה" : "Key points"), lang + "/" + slug + " label");
      assert.equal((html.match(/<li\b/g) ?? []).length, post.tldr.length, lang + "/" + slug + " items");
      assert.ok(!/<h[1-6]\b/.test(html), "tldr box must not add a heading");
      assert.ok(!/<a\b/.test(html), "tldr box must not add links");
    }
  }
  assert.equal(renderToStaticMarkup(createElement(BlogTldr, { lines: [], lang: "he" })), "");
});

test("tldr stays out of the article body, so narration text is unaffected", () => {
  for (const lang of LANGS) {
    for (const slug of posts(lang)) {
      const post = getPost(slug, lang)!;
      assert.ok(!post.bodyMd.includes("tldr"), lang + "/" + slug);
    }
  }
});

test("both sleep posts have a bedtime routine section", () => {
  assert.match(getPost("yeled-lo-rotze-lishon", "he")!.bodyMd, /^## טקס שינה/m);
  assert.match(getPost("child-wont-go-to-sleep", "en")!.bodyMd, /^## Bedtime routine/m);
});
