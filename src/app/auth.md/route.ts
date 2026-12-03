import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/agent-facts";

const BODY =
  `# Auth\n\n` +
  `Kidsit AI's public agent surfaces need no authentication:\n\n` +
  `- WebMCP tools (registered on every page)\n` +
  `- MCP server: ${SITE_URL}/api/mcp\n` +
  `- NLWeb-style search: ${SITE_URL}/ask\n` +
  `- All /.well-known discovery files, llms.txt, agents.md, pricing.md\n\n` +
  `There is no API key, bearer token, or account required for any of the above. Every tool they ` +
  `expose is read-only and does not call Kidsit's paid app API.\n\n` +
  `${SITE_URL}/admin/* is a separate, human-only area gated by a password-protected session cookie ` +
  `(form login, not a bearer/OAuth challenge). It is closed to agents (see robots.txt) and out of ` +
  `scope for this document: it isn't an agent surface.\n`;

export function GET() {
  return new NextResponse(BODY, {
    headers: { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
