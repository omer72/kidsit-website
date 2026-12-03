import { NextResponse, type NextRequest } from "next/server";
import { searchBlog } from "@/lib/agent-tools";

// Read-only blog search used by the WebMCP search_blog tool (browser fetch) and available
// directly for debugging. No auth, no paid app API, no writes.
export function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const results = searchBlog(searchParams.get("query") ?? searchParams.get("q"), searchParams.get("lang"));
  return NextResponse.json({ results }, { headers: { "Cache-Control": "public, max-age=300" } });
}
