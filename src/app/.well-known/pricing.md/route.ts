import { NextResponse } from "next/server";
import { pricingMd } from "@/lib/agent-docs";

export function GET() {
  return new NextResponse(pricingMd(), {
    headers: { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
