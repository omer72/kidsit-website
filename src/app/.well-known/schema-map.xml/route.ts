import { NextResponse } from "next/server";
import { SITE_URL } from "@/lib/agent-facts";

// Schema Map: a sitemap-shaped XML document (per NLWeb's Schema Feeds convention) pointing at
// one or more Schema Feeds. Linked from llms.txt (robots.txt no longer carries a `schemamap:` line).
export function GET() {
  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" ` +
    `xmlns:sf="https://schema.org/sitemapextension/1.0">\n` +
    `  <url>\n` +
    `    <loc>${SITE_URL}/.well-known/schema-feed.jsonl</loc>\n` +
    `    <sf:contentType>structuredData/schema.org</sf:contentType>\n` +
    `  </url>\n` +
    `</urlset>\n`;
  return new NextResponse(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
