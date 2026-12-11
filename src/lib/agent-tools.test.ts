import assert from "node:assert/strict";
import test from "node:test";
import { POST } from "../app/api/mcp/route";
import { AGENT_TOOLS } from "./agent-tools-meta";
import { searchBlog, whatIsKidsit, getPricing, getAppLinks, contact, MAX_SEARCH_RESULTS } from "./agent-tools";

test("searchBlog: finds a known Hebrew post by keyword and caps results", () => {
  const hits = searchBlog("זעם", "he");
  assert.ok(hits.length > 0);
  assert.ok(hits.every((h) => h.url.startsWith("https://kidsit.ai/he/blog/")));
  assert.ok(hits.length <= MAX_SEARCH_RESULTS);
});

test("searchBlog: finds a known English post by keyword", () => {
  const hits = searchBlog("meltdown", "en");
  assert.ok(hits.some((h) => h.url.includes("screen-time-meltdown")));
});

test("searchBlog: empty query returns recent posts, not an error", () => {
  const hits = searchBlog("", "en");
  assert.ok(hits.length > 0);
});

test("searchBlog: no match returns an empty array", () => {
  const hits = searchBlog("zzzzznonexistentqueryzzzzz", "en");
  assert.deepEqual(hits, []);
});

test("whatIsKidsit / getPricing / getAppLinks / contact: read-only facts, no paid API fields", () => {
  const info = whatIsKidsit();
  assert.ok(info.summary.length > 20);
  const pricing = getPricing();
  assert.equal(pricing.plans.length, 2);
  assert.ok(!JSON.stringify(pricing).match(/trial/i));
  const links = getAppLinks();
  assert.match(links.appStore, /^https:\/\/apps\.apple\.com\//);
  assert.match(links.googlePlay, /^https:\/\/play\.google\.com\//);
  const c = contact();
  assert.match(c.email, /@kidsit\.ai$/);
});

// --- MCP surface (Ora fixes: descriptions, instructions, verb names, outputSchema) ---

type Schema = {
  type?: string | string[];
  properties?: Record<string, Schema>;
  required?: string[];
  additionalProperties?: boolean;
  items?: Schema;
  maxItems?: number;
  enum?: unknown[];
};

// Minimal JSON Schema check for the subset our outputSchemas use (no new dependency).
function validate(schema: Schema, value: unknown, path = "$"): string[] {
  const types = [schema.type ?? []].flat();
  const actual = value === null ? "null" : Array.isArray(value) ? "array" : Number.isInteger(value) ? "integer" : typeof value;
  if (types.length && !types.includes(actual)) return [`${path}: expected ${types.join("|")}, got ${actual}`];
  if (schema.enum && !schema.enum.includes(value)) return [`${path}: ${String(value)} not in enum`];
  const errors: string[] = [];
  if (actual === "object" && schema.properties) {
    const obj = value as Record<string, unknown>;
    for (const key of schema.required ?? []) if (!(key in obj)) errors.push(`${path}.${key}: missing`);
    for (const [key, v] of Object.entries(obj)) {
      const sub = schema.properties[key];
      if (sub) errors.push(...validate(sub, v, `${path}.${key}`));
      else if (schema.additionalProperties === false) errors.push(`${path}.${key}: not allowed`);
    }
  }
  if (actual === "array" && schema.items) {
    const arr = value as unknown[];
    if (schema.maxItems !== undefined && arr.length > schema.maxItems) errors.push(`${path}: more than ${schema.maxItems} items`);
    arr.forEach((v, i) => errors.push(...validate(schema.items!, v, `${path}[${i}]`)));
  }
  return errors;
}

async function rpc(method: string, params?: Record<string, unknown>) {
  const req = new Request("http://localhost/api/mcp", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  const res = await POST(req as never);
  return (await res.json()) as { result?: Record<string, unknown>; error?: { message: string } };
}

const NEW_NAMES = ["get_kidsit_overview", "search_blog", "get_pricing", "get_app_links", "get_support_contact"];

test("MCP initialize: instructions use the new tool names; version 1.1.0", async () => {
  const { result } = await rpc("initialize", { protocolVersion: "2025-06-18", capabilities: {} });
  const instructions = String(result?.instructions ?? "");
  for (const name of NEW_NAMES) assert.ok(instructions.includes(name), name);
  assert.doesNotMatch(instructions, /what_is_kidsit/);
  assert.equal((result?.serverInfo as { version: string }).version, "1.1.0");
});

test("MCP tools/list: exactly the 5 new names, rich descriptions, outputSchema on each", async () => {
  const { result } = await rpc("tools/list");
  const tools = result?.tools as { name: string; description: string; outputSchema?: Schema }[];
  assert.deepEqual(tools.map((t) => t.name), NEW_NAMES);
  for (const t of tools) {
    assert.ok(t.description.length >= 80, `${t.name} description is ${t.description.length} chars`);
    assert.match(t.description, /^Use when /);
    assert.match(t.description, /Returns /);
    assert.equal(t.outputSchema?.type, "object");
  }
});

test("MCP tools/call: structuredContent matches outputSchema and the text content, for every tool", async () => {
  for (const tool of AGENT_TOOLS) {
    const args = tool.name === "search_blog" ? { query: "tantrum", lang: "en" } : {};
    const { result } = await rpc("tools/call", { name: tool.name, arguments: args });
    const structured = result?.structuredContent;
    const text = (result?.content as { text: string }[])[0].text;
    assert.deepEqual(JSON.parse(text), structured);
    assert.deepEqual(validate(tool.outputSchema as Schema, structured), [], tool.name);
  }
  const { result } = await rpc("tools/call", { name: "search_blog", arguments: { query: "", lang: "he" } });
  assert.deepEqual(validate(AGENT_TOOLS[1].outputSchema as Schema, result?.structuredContent), []);
});

test("MCP tools/call: old names still work as hidden aliases with identical output", async () => {
  for (const [oldName, newName] of [["what_is_kidsit", "get_kidsit_overview"], ["contact", "get_support_contact"]]) {
    const a = await rpc("tools/call", { name: oldName, arguments: {} });
    const b = await rpc("tools/call", { name: newName, arguments: {} });
    assert.deepEqual(a.result, b.result);
  }
  const unknown = await rpc("tools/call", { name: "toString", arguments: {} });
  assert.match(unknown.error?.message ?? "", /Unknown tool/);
});
