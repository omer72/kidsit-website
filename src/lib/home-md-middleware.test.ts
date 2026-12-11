import test from "node:test";
import assert from "node:assert/strict";
import { NextRequest } from "next/server";
import { middleware } from "../middleware";
import { homeMd } from "./agent-docs";

const get = (headers: Record<string, string>) => middleware(new NextRequest("https://kidsit.ai/", { headers }));

test("homepage markdown is returned by middleware itself, with Vary: Accept and the /en.md body", async () => {
  for (const headers of [{ accept: "text/markdown" }, { "user-agent": "Claude-User/1.0", accept: "*/*" }]) {
    const res = get(headers);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("vary"), "Accept");
    assert.equal(res.headers.get("content-type"), "text/markdown; charset=utf-8");
    assert.equal(res.headers.get("x-middleware-rewrite"), null);
    assert.equal(await res.text(), homeMd("en"));
  }
});

test("homepage with Accept: text/html still redirects to a language", () => {
  const res = get({ accept: "text/html,text/markdown", "accept-language": "he" });
  assert.equal(res.status, 307);
  assert.equal(res.headers.get("location"), "https://kidsit.ai/he");
});
