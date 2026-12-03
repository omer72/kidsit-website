import { readFileSync } from "node:fs";
import { join } from "node:path";
import { NextResponse } from "next/server";

// Same content as /llms.txt, served as text/markdown (the markdown-negotiation check accepts
// a static llms.md/auth.md/agents.md at root as the baseline, no homepage negotiation required).
export function GET() {
  const body = readFileSync(join(process.cwd(), "public/llms.txt"), "utf8");
  return new NextResponse(body, {
    headers: { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
