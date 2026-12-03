import { NextResponse } from "next/server";

// Hand-written route handler, not the next/MetadataRoute.Robots convention: that convention has
// no way to emit a custom `schemamap:` directive. Policy is unchanged from the previous robots.ts
// (same allow/disallow, same explicit per-crawler AI_USER_AGENTS groups); this only adds the
// schemamap line.
const ALLOW = "/";
const DISALLOW = ["/admin", "/marketing"] as const;

const AI_USER_AGENTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Perplexity-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "Google-Extended",
  "Applebot-Extended",
] as const;

function group(userAgent: string): string {
  return [`User-agent: ${userAgent}`, `Allow: ${ALLOW}`, ...DISALLOW.map((d) => `Disallow: ${d}`)].join("\n");
}

export function GET() {
  const body =
    [group("*"), ...AI_USER_AGENTS.map(group)].join("\n\n") +
    "\n\n" +
    "Sitemap: https://kidsit.ai/sitemap.xml\n" +
    "schemamap: https://kidsit.ai/.well-known/schema-map.xml\n";
  return new NextResponse(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
