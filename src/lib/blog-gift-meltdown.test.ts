import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const root = new URL("../../", import.meta.url);
const read = (p: string) => readFileSync(new URL(p, root), "utf8");
const he = read("content/blog/he/yeled-mitparek-bematanot.md");
const en = read("content/blog/en/toddler-meltdown-opening-presents.md");
const count = (s: string, needle: string) => s.split(needle).length - 1;

test("gift post HE: one thank-you wording in the body and the FAQ, matching the EN 'thinking of us'", () => {
  assert.equal(count(he, "«תודה, שחשבת עלינו.»"), 1, "body line");
  assert.equal(count(he, "(«תודה, שחשבת עלינו»)"), 1, "FAQ line");
  assert.ok(!he.includes("ששמת לב"));
  assert.equal(count(en, "Thank you for thinking of us"), 2);
});

test("gift post HE: one rehearsal line in the prose, the pull quote and the FAQ; EN matches", () => {
  assert.equal(count(he, "מספיק להגיד תודה"), 3);
  assert.equal(count(he, "«מספיק להגיד תודה, ואחר כך תספר לי.»"), 2, "prose and FAQ");
  assert.equal(count(he, "מותר להיות מאוכזב. מספיק להגיד תודה, ואחר כך תספר לי.»"), 1, "pull quote");
  assert.ok(!he.includes("כמה לא אהבת") && !he.includes("מה חשבת באמת"));
  assert.equal(count(en, "say thank you, and you can tell me later"), 2);
  assert.ok(!en.includes("what you really thought"));
});

test("gift post: no cross-links to other posts remain, and any blog link stays inside its language", () => {
  // Links to other blog posts were removed from all post bodies; any internal blog link left must stay in its own language.
  assert.ok(!he.includes("](/he/blog/kibui-masach)"));
  assert.ok(!en.includes("](/en/blog/screen-time-meltdown)"));
  assert.ok(!/\]\(\/en\//.test(he), "HE post links an EN page");
  assert.ok(!/\]\(\/he\//.test(en), "EN post links a HE page");
  for (const [lang, body] of [["he", he], ["en", en]] as const) {
    for (const m of body.matchAll(/\]\(\/(he|en)\/blog\/([a-z0-9-]+)\)/g)) {
      assert.equal(m[1], lang);
      assert.ok(existsSync(new URL(`content/blog/${lang}/${m[2]}.md`, root)), m[0]);
    }
  }
});
