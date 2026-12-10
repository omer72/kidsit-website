import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/agent-facts";

export function GET() {
  const body = {
    $schema: "https://modelcontextprotocol.io/schemas/server-card/v1",
    name: "ai.kidsit/mcp",
    description: "Read-only Kidsit AI tools: blog search, pricing, app links, contact. No auth, no writes.",
    version: "1.1.0",
    remotes: [{ url: `${SITE_URL}/api/mcp`, transport: "streamable-http" }],
  };
  return NextResponse.json(body, { headers: { "Cache-Control": "public, max-age=3600" } });
}
