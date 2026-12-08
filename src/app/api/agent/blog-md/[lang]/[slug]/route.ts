import { NextResponse } from "next/server";
import { blogPostMd } from "@/lib/agent-docs";
import { LANGS, type Lang } from "@/dictionaries";

const isLang = (l: string): l is Lang => (LANGS as readonly string[]).includes(l);

// Rewrite target for /he/blog/:slug.md and /en/blog/:slug.md (see next.config.mjs rewrites).
// A dedicated API route, not a sibling of the existing [slug]/page.tsx, because Next.js does not
// allow two differently-named dynamic segments at the same route level.
export function GET(_req: Request, { params }: { params: { lang: string; slug: string } }) {
  const { lang, slug } = params;
  if (!isLang(lang)) return new NextResponse("Not found", { status: 404 });
  const md = blogPostMd(lang, slug);
  if (!md) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(md, {
    headers: { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
