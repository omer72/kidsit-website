import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/agent-facts";

// MCP discovery document.
export function GET() {
  return NextResponse.json(
    {
      mcpServers: {
        "kidsit-ai": {
          url: `${SITE_URL}/api/mcp`,
          transport: "streamable-http",
        },
      },
      serverCard: `${SITE_URL}/.well-known/mcp/server-card.json`,
    },
    { headers: { "Cache-Control": "public, max-age=3600" } },
  );
}
