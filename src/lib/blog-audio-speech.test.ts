import assert from "node:assert/strict";
import test from "node:test";
import { isSpeechAbort, pickVoice, speechChunks } from "./blog-audio-speech";

test("pickVoice: Hebrew accepts he-IL, he_IL (Android) and iw; prefers the exact he-IL", () => {
  assert.equal(pickVoice([{ lang: "en-US" }], "he"), null);
  assert.equal(pickVoice([], "he"), null);
  assert.deepEqual(pickVoice([{ lang: "en-US" }, { lang: "he_IL" }], "he"), { lang: "he_IL" });
  assert.deepEqual(pickVoice([{ lang: "iw-IL" }], "he"), { lang: "iw-IL" });
  assert.deepEqual(pickVoice([{ lang: "he" }, { lang: "he-IL" }], "he"), { lang: "he-IL" });
});

test("pickVoice: English matches en-* only, not Hebrew or look-alikes such as 'enz'", () => {
  assert.equal(pickVoice([{ lang: "he-IL" }, { lang: "enz-XX" }], "en"), null);
  assert.deepEqual(pickVoice([{ lang: "en_GB" }, { lang: "en-US" }], "en"), { lang: "en-US" });
});

test("speechChunks: short paragraphs stay whole, blanks are dropped, spaces collapse", () => {
  assert.deepEqual(speechChunks(["  one   two ", "", "three"]), ["one two", "three"]);
});

test("speechChunks: long paragraphs are cut at sentence ends and never exceed the limit", () => {
  const sentence = "זה משפט אחד שמסתיים בנקודה. ";
  const long = sentence.repeat(30).trim();
  const chunks = speechChunks([long], 120);
  assert.ok(chunks.length > 1);
  for (const c of chunks) assert.ok(c.length <= 120, String(c.length));
  for (const c of chunks) assert.ok(c.endsWith("."), c);
  assert.equal(chunks.join(" "), long);
});

test("speechChunks: a single sentence with no punctuation is cut at spaces", () => {
  const words = Array.from({ length: 80 }, (_, i) => "word" + i).join(" ");
  const chunks = speechChunks([words], 100);
  for (const c of chunks) assert.ok(c.length <= 100);
  assert.equal(chunks.join(" "), words);
});

test("isSpeechAbort: only canceled and interrupted are deliberate stops", () => {
  assert.ok(isSpeechAbort("canceled"));
  assert.ok(isSpeechAbort("interrupted"));
  assert.ok(!isSpeechAbort("language-unavailable"));
  assert.ok(!isSpeechAbort("synthesis-failed"));
  assert.ok(!isSpeechAbort(undefined));
});
