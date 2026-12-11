import { NextResponse, type NextRequest } from "next/server";
import { shouldBypassLocale } from "@/lib/locale-bypass";
import { notFoundMd } from "@/lib/not-found-copy";
import { HOME_MD_EN } from "@/generated/home-md";

// Full Accept-Language parsing with q-values; "iw" is the legacy code for Hebrew.
function prefersHebrew(header: string | null): boolean {
  let best: { lang: "he" | "en"; q: number } | null = null;
  for (const part of (header ?? "").split(",")) {
    const [tag, ...params] = part.trim().toLowerCase().split(";");
    const base = tag.split("-")[0];
    const lang = base === "he" || base === "iw" ? "he" : base === "en" ? "en" : null;
    if (!lang) continue;
    const qp = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
    const q = qp ? Number(qp.slice(2)) : 1;
    if (!(q > 0)) continue;
    if (!best || q > best.q) best = { lang, q };
  }
  return best?.lang === "he";
}

// Pages that exist under both /he and /en; their bare form redirects to the visitor's language.
const LOCALIZED = new Set(["/", "/privacy", "/terms", "/support", "/accessibility", "/about", "/editorial-policy"]);

/** True only when Accept explicitly prefers markdown over html (the two curl cases Ora tests). */
function prefersMarkdown(accept: string | null): boolean {
  if (!accept) return false;
  return accept.includes("text/markdown") && !accept.includes("text/html");
}

// Agent user-agents that read markdown and send a generic Accept header (not text/html).
const MARKDOWN_BOT_UA = /Claude-User|Perplexity-User|ChatGPT-User/;
function isMarkdownBotUA(userAgent: string | null, accept: string | null): boolean {
  if (!userAgent || !MARKDOWN_BOT_UA.test(userAgent)) return false;
  return !accept || !accept.includes("text/html");
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  // /api/* is a route handler (insights). Rewriting it to /en/api/* would 404.
  if (shouldBypassLocale(pathname)) return NextResponse.next();

  // Homepage markdown negotiation (bonus check: Accept: text/markdown on "/" returns markdown,
  // Vary: Accept, while Accept: text/html is unaffected). x-default is English, same as /index.md.
  // Also covers bot UAs (Claude-User, Perplexity-User, ChatGPT-User) that send a generic Accept.
  if (
    pathname === "/" &&
    (prefersMarkdown(req.headers.get("accept")) || isMarkdownBotUA(req.headers.get("user-agent"), req.headers.get("accept")))
  ) {
    // Returned directly, not rewritten to /en.md: on Vercel a rewrite to a prerendered route
    // gets Next's own Vary and loses Accept. Same body as /en.md, generated at build time.
    return new NextResponse(HOME_MD_EN, {
      headers: { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "public, max-age=3600", Vary: "Accept" },
    });
  }

  const cookie = req.cookies.get("NEXT_LOCALE")?.value;
  const he = cookie === "he" || cookie === "en" ? cookie === "he" : prefersHebrew(req.headers.get("accept-language"));

  // Bare /blog(/...) stays the Hebrew blog. English lives at /en/blog, which the matcher
  // does not send through here (paths under /en and /he are excluded).
  if (pathname === "/blog" || pathname.startsWith("/blog/")) {
    const url = new URL(`/he${pathname}`, req.url);
    url.search = req.nextUrl.search;
    return NextResponse.redirect(url, 307);
  }

  const path = pathname === "/" ? "" : pathname;
  const url = new URL(`/${he ? "he" : "en"}${path}`, req.url);
  url.search = req.nextUrl.search;
  if (LOCALIZED.has(pathname)) return NextResponse.redirect(url, 307);
  // Markdown twin of the 404 (same negotiation as the homepage above) for an unknown bare path:
  // an agent gets a markdown body instead of the HTML not-found page.
  if (prefersMarkdown(req.headers.get("accept")) || isMarkdownBotUA(req.headers.get("user-agent"), req.headers.get("accept"))) {
    return new NextResponse(notFoundMd(he ? "he" : "en"), {
      status: 404,
      headers: { "Content-Type": "text/markdown; charset=utf-8", Vary: "Accept" },
    });
  }
  // Anything else without a /he or /en prefix doesn't exist: render the localized 404 (status 404, URL unchanged)
  // inside the visitor's language layout instead of Next's bare default page.
  return NextResponse.rewrite(url);
}

// Every path except /api/..., /he/..., /en/..., Next internals and files (anything with an extension).
export const config = { matcher: ["/", "/((?!_next/|api/|he/|he$|en/|en$|.*\\.).*)"] };
