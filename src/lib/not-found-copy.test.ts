import { test } from "node:test";
import assert from "node:assert/strict";
import { notFoundMd, NOT_FOUND_TEXT } from "./not-found-copy";

test("notFoundMd: frontmatter status 404 and matches the HTML not-found copy, per language", () => {
  for (const lang of ["en", "he"] as const) {
    const md = notFoundMd(lang);
    assert.match(md, /^---\ntitle: .+\nstatus: 404\n---\n\n/);
    assert.ok(md.includes(NOT_FOUND_TEXT[lang].title));
    assert.ok(md.includes(NOT_FOUND_TEXT[lang].body));
    assert.ok(md.includes(NOT_FOUND_TEXT[lang].home));
    assert.ok(md.includes(`https://kidsit.ai/${lang}`));
  }
});
