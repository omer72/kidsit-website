import type { MetadataRoute } from "next";

// A specific User-agent group replaces the * group for that crawler, so /admin
// and /marketing must be repeated on every group. Policy is unchanged: allow
// the site, keep those two paths closed.
const ALLOW = "/";
const DISALLOW = ["/admin", "/marketing"] as const;

// Explicit allow for well-known AI crawlers (same rules as *). No xAI/Grok
// crawler token is listed: none is documented, so those bots stay on *.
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

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: ALLOW, disallow: [...DISALLOW] },
      ...AI_USER_AGENTS.map((userAgent) => ({
        userAgent,
        allow: ALLOW,
        disallow: [...DISALLOW],
      })),
    ],
    sitemap: "https://kidsit.ai/sitemap.xml",
  };
}
