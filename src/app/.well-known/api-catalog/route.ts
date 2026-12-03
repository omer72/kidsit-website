import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/agent-facts";

// RFC 9727 linkset: a machine-readable index of this site's API/agent endpoints.
export function GET() {
  const body = {
    linkset: [
      {
        anchor: SITE_URL,
        item: [
          { href: `${SITE_URL}/api/mcp` },
          { href: `${SITE_URL}/ask` },
          { href: `${SITE_URL}/api/agent/search-blog` },
        ],
        "service-desc": [{ href: `${SITE_URL}/.well-known/mcp/server-card.json`, type: "application/mcp-server-card+json" }],
        "service-doc": [{ href: `${SITE_URL}/agents.md`, type: "text/markdown" }],
      },
    ],
  };
  return new NextResponse(JSON.stringify(body), {
    headers: {
      "Content-Type": 'application/linkset+json;profile="https://www.rfc-editor.org/info/rfc9727"',
      "Cache-Control": "public, max-age=3600",
    },
  });
}
