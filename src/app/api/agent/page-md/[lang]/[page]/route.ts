import { NextResponse } from "next/server";
import { staticPageMd } from "@/lib/static-page-md";
import { LANGS, type Lang } from "@/dictionaries";

const isLang = (l: string): l is Lang => (LANGS as readonly string[]).includes(l);

// Rewrite target for /{he,en}/{about,accessibility,editorial-policy,privacy,terms,support}.md
// (see next.config.mjs rewrites), same pattern as the blog-md twins.
export function GET(_req: Request, { params }: { params: { lang: string; page: string } }) {
  const md = isLang(params.lang) ? staticPageMd(params.lang, params.page) : null;
  if (!md) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(md, {
    headers: { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
