import test from "node:test";
import assert from "node:assert/strict";
import { NextRequest, type NextFetchEvent } from "next/server";
import { middleware } from "../middleware";
import { homeMd } from "./agent-docs";

// ora's transmitter only reports when ORA_INGEST_KEY is set; unset, the middleware must behave as before.
delete process.env.ORA_INGEST_KEY;
delete process.env.ORA_DOMAIN_ID;
const event = { waitUntil() {} } as unknown as NextFetchEvent;
const at = (path: string, headers: Record<string, string> = {}) =>
  middleware(new NextRequest(`https://kidsit.ai${path}`, { headers }), event);
const get = (headers: Record<string, string>) => at("/", headers);

test("homepage markdown is returned by middleware itself, with Vary: Accept and the /en.md body", async () => {
  for (const headers of [{ accept: "text/markdown" }, { "user-agent": "Claude-User/1.0", accept: "*/*" }]) {
    const res = await get(headers);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("vary"), "Accept");
    assert.equal(res.headers.get("content-type"), "text/markdown; charset=utf-8");
    assert.equal(res.headers.get("x-middleware-rewrite"), null);
    assert.equal(await res.text(), homeMd("en"));
  }
});

test("homepage with Accept: text/html still redirects to a language", async () => {
  const res = await get({ accept: "text/html,text/markdown", "accept-language": "he" });
  assert.equal(res.status, 307);
  assert.equal(res.headers.get("location"), "https://kidsit.ai/he");
});

test("paths the widened matcher adds pass straight through; the old ones behave as before", async () => {
  const passThrough = ["/en", "/he", "/en/about", "/he/blog/x", "/robots.txt", "/llms.txt", "/en/about.md", "/.well-known/agent-card.json", "/index.md"];
  for (const path of passThrough) {
    const res = await at(path, { accept: "text/markdown" });
    assert.equal(res.headers.get("x-middleware-next"), "1", path);
    assert.equal(res.headers.get("x-middleware-rewrite"), null, path);
  }
  const ask = await at("/ask?query=tantrum");
  assert.equal(ask.headers.get("x-middleware-next"), "1");
  const bare = await at("/privacy", { "accept-language": "en" });
  assert.equal(bare.status, 307);
  assert.equal(bare.headers.get("location"), "https://kidsit.ai/en/privacy");
  const missing = await at("/nope", { accept: "text/markdown" });
  assert.equal(missing.status, 404);
  assert.equal(missing.headers.get("vary"), "Accept");
});
