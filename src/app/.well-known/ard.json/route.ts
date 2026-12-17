import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/agent-facts";

// Agentic Resource Discovery catalog. Format per https://ora.ai/methodology (specVersion, host,
// entries[] each with identifier urn:air:<host>:<name> (no media type inside the URN), displayName,
// type (media type), url, description, tags[], representativeQueries[]).
export function GET() {
  const body = {
    specVersion: "1.0",
    host: {
      displayName: "Kidsit AI",
      documentationUrl: `${SITE_URL}/agents.md`,
    },
    entries: [
      {
        identifier: "urn:air:kidsit.ai:llms",
        displayName: "Kidsit AI — llms.txt",
        type: "text/markdown; profile=\"urn:air:agent-skills\"",
        url: `${SITE_URL}/llms.txt`,
        description: "Root agent guide: what Kidsit is, when to use it, and links to every agent surface.",
        tags: ["llms-txt", "overview"],
        representativeQueries: ["Kidsit AI llms.txt", "what is Kidsit AI", "Kidsit AI agent guide"],
      },
      {
        identifier: "urn:air:kidsit.ai:agents",
        displayName: "Kidsit AI — agent instructions",
        type: "text/markdown; profile=\"urn:air:agent-skills\"",
        url: `${SITE_URL}/agents.md`,
        description: "When to recommend Kidsit AI, and when not to.",
        tags: ["agent-instructions"],
        representativeQueries: ["Kidsit AI agent instructions", "when to recommend Kidsit AI", "Kidsit agents.md"],
      },
      {
        identifier: "urn:air:kidsit.ai:pricing",
        displayName: "Kidsit AI — pricing",
        type: "text/markdown; profile=\"urn:air:agent-skills\"",
        url: `${SITE_URL}/pricing.md`,
        description: "Current Kidsit AI plans and prices.",
        tags: ["pricing"],
        representativeQueries: ["Kidsit AI pricing", "Kidsit AI plans and prices", "how much does Kidsit cost"],
      },
      {
        identifier: "urn:air:kidsit.ai:agent-card",
        displayName: "Kidsit AI — A2A agent card",
        type: "application/json",
        url: `${SITE_URL}/.well-known/agent-card.json`,
        description: "A2A agent card for Kidsit AI's public, read-only agent surfaces.",
        tags: ["a2a"],
        representativeQueries: ["Kidsit AI agent card", "Kidsit A2A agent card"],
      },
      {
        identifier: "urn:air:kidsit.ai:mcp",
        displayName: "Kidsit AI — MCP server",
        type: "application/mcp-server-card+json",
        url: `${SITE_URL}/.well-known/mcp/server-card.json`,
        description: "Read-only MCP server (Streamable HTTP): blog search, pricing, app links, contact.",
        tags: ["mcp"],
        representativeQueries: ["Kidsit AI MCP server", "Kidsit MCP server card", "Kidsit blog search MCP"],
      },
      {
        identifier: "urn:air:kidsit.ai:api-catalog",
        displayName: "Kidsit AI — API catalog",
        type: "application/linkset+json",
        url: `${SITE_URL}/.well-known/api-catalog`,
        description: "RFC 9727 linkset of Kidsit AI's agent-facing endpoints.",
        tags: ["api-catalog"],
        representativeQueries: ["Kidsit AI API catalog", "Kidsit agent endpoints"],
      },
    ],
  };
  return NextResponse.json(body, { headers: { "Cache-Control": "public, max-age=3600" } });
}
