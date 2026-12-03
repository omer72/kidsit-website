import { NextResponse } from "next/server";
import { notFound } from "next/navigation";
import { localeLlmsTxt } from "@/lib/agent-docs";
import { LANGS, type Lang } from "@/dictionaries";

const isLang = (l: string): l is Lang => (LANGS as readonly string[]).includes(l);

export function GET(_req: Request, { params }: { params: { lang: string } }) {
  if (!isLang(params.lang)) notFound();
  return new NextResponse(localeLlmsTxt(params.lang), {
    headers: { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
