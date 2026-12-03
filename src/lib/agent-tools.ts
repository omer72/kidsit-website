import { listPosts, type PostMeta } from "@/lib/blog";
import type { Lang } from "@/dictionaries";
import { SITE_URL, WHAT_IS_KIDSIT, PRICING, APP_LINKS, CONTACT } from "@/lib/agent-facts";

// Server-only, read-only logic shared by the WebMCP search_blog tool (via the API route below),
// the MCP server (/api/mcp) and NLWeb /ask. No paid app API, no writes, no user data.

export const MAX_SEARCH_RESULTS = 10;

export type BlogSearchHit = {
  title: string;
  description: string;
  url: string;
  date: string;
  topic: string | null;
};

function toHit(post: PostMeta): BlogSearchHit {
  return {
    title: post.title,
    description: post.description,
    url: `${SITE_URL}${post.path}`,
    date: post.date,
    topic: post.topic,
  };
}

function normalizeLang(lang: unknown): Lang {
  return lang === "en" ? "en" : lang === "he" ? "he" : "he";
}

/** Plain keyword search over title, description and topic. No LLM, no external calls. */
export function searchBlog(query: unknown, lang: unknown): BlogSearchHit[] {
  const q = String(query ?? "")
    .trim()
    .toLowerCase();
  const posts = listPosts(normalizeLang(lang));
  if (!q) return posts.slice(0, MAX_SEARCH_RESULTS).map(toHit);
  const terms = q.split(/\s+/).filter(Boolean);
  const scored = posts
    .map((post) => {
      const haystack = `${post.title} ${post.description} ${post.topic ?? ""}`.toLowerCase();
      const score = terms.reduce((n, term) => n + (haystack.includes(term) ? 1 : 0), 0);
      return { post, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || b.post.date.localeCompare(a.post.date));
  return scored.slice(0, MAX_SEARCH_RESULTS).map((entry) => toHit(entry.post));
}

export function whatIsKidsit(): { summary: string; url: string } {
  return { summary: WHAT_IS_KIDSIT, url: `${SITE_URL}/en` };
}

export function getPricing() {
  return PRICING;
}

export function getAppLinks() {
  return APP_LINKS;
}

export function contact() {
  return CONTACT;
}
