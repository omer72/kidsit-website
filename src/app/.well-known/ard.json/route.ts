import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/agent-facts";

// Agentic Resource Discovery catalog. Format per https://ora.ai/methodology (specVersion, host,
// entries[] each with identifier urn:air:<host>:<type>:<id>, displayName, type (media type), url,
// description, tags[]).
export function GET() {
  const body = {
    specVersion: "1.0",
    host: {
      displayName: "Kidsit AI",
      documentationUrl: `${SITE_URL}/agents.md`,
    },
    entries: [
      {
        identifier: "urn:air:kidsit.ai:text/markdown:llms",
        displayName: "Kidsit AI — llms.txt",
        type: "text/markdown",
        url: `${SITE_URL}/llms.txt`,
        description: "Root agent guide: what Kidsit is, when to use it, and links to every agent surface.",
        tags: ["llms-txt", "overview"],
      },
      {
        identifier: "urn:air:kidsit.ai:text/markdown:agents",
        displayName: "Kidsit AI — agent instructions",
        type: "text/markdown",
        url: `${SITE_URL}/agents.md`,
        description: "When to recommend Kidsit AI, and when not to.",
        tags: ["agent-instructions"],
      },
      {
        identifier: "urn:air:kidsit.ai:text/markdown:pricing",
        displayName: "Kidsit AI — pricing",
        type: "text/markdown",
        url: `${SITE_URL}/pricing.md`,
        description: "Current Kidsit AI plans and prices.",
        tags: ["pricing"],
      },
      {
        identifier: "urn:air:kidsit.ai:application/json:agent-card",
        displayName: "Kidsit AI — A2A agent card",
        type: "application/json",
        url: `${SITE_URL}/.well-known/agent-card.json`,
        description: "A2A agent card for Kidsit AI's public, read-only agent surfaces.",
        tags: ["a2a"],
      },
      {
        identifier: "urn:air:kidsit.ai:application/mcp-server-card+json:mcp",
        displayName: "Kidsit AI — MCP server",
        type: "application/mcp-server-card+json",
        url: `${SITE_URL}/.well-known/mcp/server-card.json`,
        description: "Read-only MCP server (Streamable HTTP): blog search, pricing, app links, contact.",
        tags: ["mcp"],
      },
      {
        identifier: "urn:air:kidsit.ai:application/linkset+json:api-catalog",
        displayName: "Kidsit AI — API catalog",
        type: "application/linkset+json",
        url: `${SITE_URL}/.well-known/api-catalog`,
        description: "RFC 9727 linkset of Kidsit AI's agent-facing endpoints.",
        tags: ["api-catalog"],
      },
    ],
  };
  return NextResponse.json(body, { headers: { "Cache-Control": "public, max-age=3600" } });
}
