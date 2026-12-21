import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { relatedPosts } from "./blog-related";
import { listPosts } from "./blog";
import { speechFromMarkdown } from "./blog-audio-text";

for (const lang of ["he", "en"] as const) {
  test(`related posts (${lang}): 3 per post, same language, never the post itself, no duplicates`, () => {
    for (const post of listPosts(lang)) {
      const rel = relatedPosts(lang, post.slug);
      assert.equal(rel.length, 3, post.slug);
      assert.ok(rel.every((p) => p.slug !== post.slug), post.slug);
      assert.equal(new Set(rel.map((p) => p.slug)).size, rel.length, post.slug);
      assert.ok(rel.every((p) => p.path.startsWith(`/${lang}/blog/`)), post.slug);
    }
  });

  test(`related posts (${lang}): same topic first`, () => {
    const posts = listPosts(lang);
    for (const post of posts) {
      if (!post.topic) continue;
      const pool = posts.filter((p) => p.slug !== post.slug && p.topic === post.topic).length;
      const rel = relatedPosts(lang, post.slug);
      const same = rel.filter((p) => p.topic === post.topic).length;
      assert.equal(same, Math.min(3, pool), post.slug);
    }
  });

  test(`every ${lang} post links to the /${lang} homepage in its body`, () => {
    const dir = join(process.cwd(), "content/blog", lang);
    const missing = readdirSync(dir)
      .filter((f) => f.endsWith(".md"))
      .filter((f) => !new RegExp(`\\]\\((https://kidsit\\.ai)?/${lang}\\)`).test(readFileSync(join(dir, f), "utf8")));
    assert.deepEqual(missing, []);
  });

  test(`speechFromMarkdown (${lang}): homepage links speak as their link text`, () => {
    const plain = speechFromMarkdown("# T\n\nב-**Kidsit AI** מחזיקים.\n", lang).text;
    const linked = speechFromMarkdown(`# T\n\nב-[**Kidsit AI**](https://kidsit.ai/${lang}) מחזיקים.\n`, lang).text;
    assert.equal(linked, plain);
  });
}

test("every related-articles cover exists", () => {
  for (const lang of ["he", "en"] as const) {
    for (const post of listPosts(lang)) {
      for (const rel of relatedPosts(lang, post.slug)) {
        readFileSync(join(process.cwd(), "public/og", lang, `${rel.slug}.png`));
      }
    }
  }
});
