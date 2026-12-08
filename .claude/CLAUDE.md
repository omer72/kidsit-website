# Kidsit AI — notes for coding agents

Next.js 14 App Router site (`kidsit-ai`), deployed on Vercel. English/Hebrew (`[lang]` segment).

- Prices, the paywall and `AUTH_ENFORCE` are not to be changed without Omer's explicit sign-off.
- `/admin/*` is a private, cookie-gated area: never index it, never remove its `noindex`/`no-store` headers.
- Agent-facing facts (pricing, product description) live in `src/lib/agent-facts.ts` and are
  shared by WebMCP, the MCP server (`/api/mcp`), `/ask`, and the generated markdown docs in
  `src/lib/agent-docs.ts` — edit facts there, not in each surface, so they can't drift apart.
- The read-only MCP server at `/api/mcp` and NLWeb-style `/ask` must stay read-only: no writes,
  no calls to the paid-app `/api/funnel`, capped response sizes.
