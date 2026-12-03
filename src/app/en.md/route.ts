import { NextResponse } from "next/server";
import { homeMd } from "@/lib/agent-docs";

export function GET() {
  return new NextResponse(homeMd("en"), {
    headers: { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
