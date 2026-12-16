import assert from "node:assert/strict";
import test from "node:test";
import { GET as ardRoute } from "../app/.well-known/ard.json/route";
import { GET as robotsRoute } from "../app/robots.txt/route";

// ARD identifier grammar required for /.well-known/ard.json: urn:air:<publisher>(:<segment>)+,
// segments limited to letters, digits, ".", "_" and "-". A media type (with "/") is not allowed.
const ARD_IDENTIFIER = /^urn:air:[a-zA-Z0-9.-]+(:[a-zA-Z0-9._-]+)+$/;

type Entry = { identifier: string; type: string; url: string; representativeQueries?: unknown };

async function manifest(): Promise<{ entries: Entry[] }> {
  return ardRoute().json();
}

test("ard.json: every entries[].identifier matches the ARD URN pattern and is unique", async () => {
  const { entries } = await manifest();
  assert.ok(entries.length > 0);
  const ids = entries.map((e) => e.identifier);
  for (const id of ids) assert.match(id, ARD_IDENTIFIER, id);
  assert.equal(new Set(ids).size, ids.length, "duplicate identifier");
  assert.deepEqual(ids, [
    "urn:air:kidsit.ai:llms",
    "urn:air:kidsit.ai:agents",
    "urn:air:kidsit.ai:pricing",
    "urn:air:kidsit.ai:agent-card",
    "urn:air:kidsit.ai:mcp",
    "urn:air:kidsit.ai:api-catalog",
  ]);
});

test("ard.json: the identifier pattern rejects media types and malformed URNs", () => {
  for (const bad of [
    "urn:air:kidsit.ai:text/markdown:llms",
    "urn:air:kidsit.ai",
    "urn:air:kidsit.ai:",
    "urn:other:kidsit.ai:llms",
    "urn:air:kidsit.ai:llms txt",
  ]) {
    assert.doesNotMatch(bad, ARD_IDENTIFIER, bad);
  }
});

test("ard.json: entries carry what Lighthouse's ARD audit needs for a full score", async () => {
  const { entries } = await manifest();
  for (const e of entries) {
    const q = e.representativeQueries;
    assert.ok(Array.isArray(q) && q.length >= 2 && q.length <= 5, e.identifier + ": 2-5 representativeQueries");
    for (const s of q as unknown[]) assert.equal(typeof s, "string");
    if (e.type.startsWith("text/markdown")) {
      assert.equal(e.type, 'text/markdown; profile="urn:air:agent-skills"', e.identifier);
    }
  }
});

test("robots.txt has no schemamap directive", async () => {
  assert.doesNotMatch(await robotsRoute().text(), /schemamap/i);
});
