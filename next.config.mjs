/** @type {import('next').NextConfig} */
// Bare /privacy, /terms, /support and /accessibility are redirected by language in src/middleware.ts.
// www → apex (P10): host match only; path and query are preserved. Domains themselves are unchanged in Vercel.
// The three rules below mirror middleware's LOCALIZED set and /blog special case so a www hit on one of
// those paths lands on the final localized apex URL in one redirect instead of bouncing through bare apex
// first (middleware would then add its own locale redirect as a second hop). With no Accept-Language signal
// (the common crawler case) middleware defaults to English too, so this doesn't change that outcome — it only
// removes the extra hop. A Hebrew-preferring visitor who starts at www (not a real traffic path: nothing
// links to www) gets English on first paint and can switch language in-page, same as any other first-visit.
const nextConfig = {
  // /admin is private: never indexed, never stored by shared caches.
  async headers() {
    return [
      // Universal Links: Apple fetches this extension-less file and needs JSON with a 200 and no redirect.
      // The path has a dot (.well-known), so the locale middleware does not touch it.
      {
        source: "/.well-known/apple-app-site-association",
        headers: [
          { key: "Content-Type", value: "application/json" },
          { key: "Cache-Control", value: "public, max-age=3600" },
        ],
      },
      {
        source: "/.well-known/assetlinks.json",
        headers: [
          { key: "Content-Type", value: "application/json" },
          { key: "Cache-Control", value: "public, max-age=3600" },
        ],
      },
      // Homepage markdown negotiation (src/middleware.ts rewrites "/" to /en.md). The Vary set in
      // middleware and in the route handlers is lost on Vercel (prerendered output gets Next's own
      // Vary), so it is set here too. The bot-UA variant also varies on User-Agent.
      {
        source: "/",
        has: [{ type: "header", key: "accept", value: ".*text/markdown.*" }],
        headers: [{ key: "Vary", value: "Accept" }],
      },
      {
        source: "/",
        has: [{ type: "header", key: "user-agent", value: ".*(Claude-User|Perplexity-User|ChatGPT-User).*" }],
        headers: [{ key: "Vary", value: "Accept, User-Agent" }],
      },
      {
        source: "/:twin(index|en).md",
        headers: [{ key: "Vary", value: "Accept" }],
      },
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Cache-Control", value: "private, no-store" },
        ],
      },
      {
        // Site-wide agent-discovery Link header (RFC 8288). Per-page markdown twins are also
        // exposed via each page's own Next.js metadata `alternates.types` <link> tag; this header
        // additionally covers the root examples Ora's own docs quote (ard, index.md, sitemap, api-catalog).
        source: "/((?!api/|admin/|marketing/).*)",
        headers: [
          {
            key: "Link",
            value:
              '</.well-known/ard.json>; rel="ard", </index.md>; rel="alternate"; type="text/markdown", </sitemap.xml>; rel="sitemap", </.well-known/api-catalog>; rel="describedby"',
          },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      // Blog post markdown twins: path+".md" per Ora's markdown-url-fallback example. A dedicated
      // API route handles both languages (see src/app/api/agent/blog-md/route.ts); this can't be a
      // sibling of the existing [slug] page because Next disallows two differently-named dynamic
      // segments at the same route level.
      { source: "/he/blog/:slug([^.]+).md", destination: "/api/agent/blog-md/he/:slug" },
      { source: "/en/blog/:slug([^.]+).md", destination: "/api/agent/blog-md/en/:slug" },
      // Static page markdown twins (about, accessibility, editorial-policy, privacy, terms, support).
      {
        source: "/:lang(he|en)/:page(about|accessibility|editorial-policy|privacy|terms|support).md",
        destination: "/api/agent/page-md/:lang/:page",
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/",
        has: [{ type: "host", value: "www.kidsit.ai" }],
        destination: "https://kidsit.ai/en",
        permanent: true,
      },
      {
        source: "/:path(privacy|terms|support|accessibility|about|editorial-policy)",
        has: [{ type: "host", value: "www.kidsit.ai" }],
        destination: "https://kidsit.ai/en/:path",
        permanent: true,
      },
      {
        source: "/blog/:path*",
        has: [{ type: "host", value: "www.kidsit.ai" }],
        destination: "https://kidsit.ai/he/blog/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.kidsit.ai" }],
        destination: "https://kidsit.ai/:path*",
        permanent: true, // 308
      },
    ];
  },
};

export default nextConfig;
