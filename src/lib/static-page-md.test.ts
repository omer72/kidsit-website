import assert from "node:assert/strict";
import test from "node:test";
import * as React from "react";

// tsx compiles the content modules' JSX in classic mode (tsconfig has jsx: preserve for Next),
// which needs a global React; load the modules after setting it.
(globalThis as { React?: unknown }).React = React;
const load = () => import("./static-page-md");

const PAGES = ["about", "accessibility", "editorial-policy", "privacy", "terms", "support"];

test("all 12 static twins render with frontmatter, H1 and canonical; unknown pages are null", async () => {
  const { staticPageMd, STATIC_MD_PAGES } = await load();
  assert.deepEqual([...STATIC_MD_PAGES].sort(), [...PAGES].sort());
  for (const lang of ["en", "he"] as const) {
    for (const page of PAGES) {
      const md = staticPageMd(lang, page)!;
      assert.match(md, new RegExp(`^---\\ntitle: .+\\ndescription: .+\\ncanonical: https://kidsit\\.ai/${lang}/${page}\\nlast-updated: .+\\n---\\n\\n# `));
      assert.match(md, lang === "he" ? /\nעודכן לאחרונה: / : /\nLast updated: /);
      assert.doesNotMatch(md, /\[object Object\]|undefined/);
    }
  }
  assert.equal(staticPageMd("en", "nope"), null);
  assert.equal(staticPageMd("en", "toString"), null);
  assert.equal(staticPageMd("fr" as never, "about"), null);
});

test("links become absolute markdown links, mailto kept, cookie tables become GFM tables", async () => {
  const { staticPageMd } = await load();
  const support = staticPageMd("en", "support")!;
  assert.match(support, /\]\(https:\/\/kidsit\.ai\/en\/privacy#delete\)/);
  assert.match(support, /\[omer\+support@kidsit\.ai\]\(mailto:omer\+support@kidsit\.ai\)/);
  assert.match(support, /\n### /);
  for (const lang of ["en", "he"] as const) {
    const privacy = staticPageMd(lang, "privacy")!;
    assert.match(privacy, /\n\| .+ \|\n\| --- \| --- \| --- \| --- \| --- \|\n\| `kidsit-consent` \|/);
  }
  assert.match(staticPageMd("he", "about")!, /\n## Kidsit AI בקצרה\n/);
  // A description containing ": " is quoted so the frontmatter stays valid YAML.
  assert.match(staticPageMd("en", "accessibility")!, /\ndescription: "Accessibility statement for kidsit\.ai: [^"\n]*"\n/);
});
