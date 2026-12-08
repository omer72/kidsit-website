import { NextResponse } from "next/server";
import { listPosts } from "@/lib/blog";
import { SITE_URL } from "@/lib/agent-facts";

// NLWeb-style Schema Feed: one schema.org JSON object per line (JSON Lines).
export function GET() {
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Kidsit AI",
    url: SITE_URL,
  };
  const posts = [...listPosts("en"), ...listPosts("he")].map((p) => ({
    "@context": "https://schema.org",
    "@type": "Article",
    headline: p.title,
    description: p.description,
    url: `${SITE_URL}${p.path}`,
    datePublished: p.date,
    dateModified: p.dateModified,
  }));
  const lines = [organization, ...posts].map((obj) => JSON.stringify(obj));
  return new NextResponse(lines.join("\n") + "\n", {
    headers: { "Content-Type": "application/jsonl; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
