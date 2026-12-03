import { NextResponse, type NextRequest } from "next/server";
import { whatIsKidsit, searchBlog, getPricing, getAppLinks, contact } from "@/lib/agent-tools";

// Minimal, read-only MCP server over Streamable HTTP (single JSON response per request; no
// session state, no SSE — simple enough that a stream isn't needed). No auth (there is nothing
// to protect: every tool is read-only and public). No paid app API calls, no writes.

const PROTOCOL_VERSION = "2025-06-18";
const UI_RESOURCE_URI = "ui://kidsit/kidsit-card";

type JsonRpcRequest = { jsonrpc?: string; id?: string | number | null; method: string; params?: Record<string, unknown> };

const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true } as const;

const TOOLS = [
  {
    name: "what_is_kidsit",
    description: "Returns a short, neutral summary of what Kidsit AI is and isn't.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { ...READ_ONLY, title: "What is Kidsit AI" },
  },
  {
    name: "search_blog",
    description: "Searches Kidsit's parenting blog by keyword.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Keywords to search for." },
        lang: { type: "string", enum: ["en", "he"], description: "Blog language." },
      },
      required: ["query"],
      additionalProperties: false,
    },
    annotations: { ...READ_ONLY, title: "Search the Kidsit blog" },
  },
  {
    name: "get_pricing",
    description: "Returns Kidsit AI's current pricing plans.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { ...READ_ONLY, title: "Get Kidsit pricing" },
    _meta: { ui: { resourceUri: UI_RESOURCE_URI } },
  },
  {
    name: "get_app_links",
    description: "Returns the App Store and Google Play links for Kidsit AI.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { ...READ_ONLY, title: "Get Kidsit app store links" },
  },
  {
    name: "contact",
    description: "Returns how to contact Kidsit AI support.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { ...READ_ONLY, title: "Contact Kidsit support" },
  },
] as const;

function textResult(value: unknown) {
  return { content: [{ type: "text", text: JSON.stringify(value) }], structuredContent: value };
}

function callTool(name: string, args: Record<string, unknown>) {
  switch (name) {
    case "what_is_kidsit":
      return textResult(whatIsKidsit());
    case "search_blog":
      return textResult({ results: searchBlog(args.query, args.lang) });
    case "get_pricing":
      return textResult(getPricing());
    case "get_app_links":
      return textResult(getAppLinks());
    case "contact":
      return textResult(contact());
    default:
      return null;
  }
}

function kidsitCardHtml(): string {
  const pricing = getPricing();
  const rows = pricing.plans
    .map((p) => `<li>${p.name}: ${p.price}/${p.period}</li>`)
    .join("");
  return (
    `<!DOCTYPE html>\n<html><head><meta charset="utf-8">` +
    `<meta name="color-scheme" content="light dark">` +
    `<title>Kidsit AI</title></head><body style="font-family:system-ui,sans-serif;margin:16px">` +
    `<h1>Kidsit AI</h1><p>First ${pricing.freeAnswers} guidance answers are free, no account.</p>` +
    `<ul>${rows}</ul></body></html>`
  );
}

function rpcResult(id: JsonRpcRequest["id"], result: unknown) {
  return NextResponse.json({ jsonrpc: "2.0", id: id ?? null, result });
}

function rpcError(id: JsonRpcRequest["id"], code: number, message: string, status = 200) {
  return NextResponse.json({ jsonrpc: "2.0", id: id ?? null, error: { code, message } }, { status });
}

export async function POST(req: NextRequest) {
  let body: JsonRpcRequest | JsonRpcRequest[];
  try {
    body = await req.json();
  } catch {
    return rpcError(null, -32700, "Parse error", 400);
  }
  if (Array.isArray(body)) {
    // Batch requests are out of scope for this minimal server.
    return rpcError(null, -32600, "Batch requests are not supported", 400);
  }
  const { id, method, params } = body;

  if (method === "notifications/initialized") {
    // A notification: no response body, per the MCP spec.
    return new NextResponse(null, { status: 202 });
  }

  if (method === "initialize") {
    return rpcResult(id, {
      protocolVersion: PROTOCOL_VERSION,
      capabilities: { tools: {}, resources: {} },
      serverInfo: { name: "ai.kidsit/mcp", version: "1.0.0" },
    });
  }

  if (method === "tools/list") {
    return rpcResult(id, { tools: TOOLS });
  }

  if (method === "tools/call") {
    const name = String(params?.name ?? "");
    const args = (params?.arguments as Record<string, unknown>) ?? {};
    const result = callTool(name, args);
    if (!result) return rpcError(id, -32602, `Unknown tool: ${name}`);
    return rpcResult(id, result);
  }

  if (method === "resources/list") {
    return rpcResult(id, {
      resources: [{ uri: UI_RESOURCE_URI, name: "Kidsit card", mimeType: "text/html;profile=mcp-app" }],
    });
  }

  if (method === "resources/read") {
    const uri = String(params?.uri ?? "");
    if (uri !== UI_RESOURCE_URI) return rpcError(id, -32602, `Unknown resource: ${uri}`);
    return rpcResult(id, {
      contents: [{ uri, mimeType: "text/html;profile=mcp-app", text: kidsitCardHtml() }],
    });
  }

  return rpcError(id, -32601, `Method not found: ${method}`);
}

// Stateless server: no GET/SSE stream to resume.
export function GET() {
  return new NextResponse("Method Not Allowed", { status: 405, headers: { Allow: "POST" } });
}
