import { type NextRequest } from "next/server";
import { searchBlog, whatIsKidsit } from "@/lib/agent-tools";

// NLWeb-shaped /ask: GET ?query=... does plain keyword search over the blog index (no LLM, no
// paid calls, no auth). Returns NLWeb-style results; set ?stream=1 (or Accept: text/event-stream)
// for an SSE variant that emits the same items as one "result" event followed by "end".
type NlwebItem = {
  "@type": "Item";
  url: string;
  name: string;
  description: string;
  site: string;
};

function toItems(query: string, lang: string | null) {
  const hits = searchBlog(query, lang ?? "en");
  if (hits.length === 0) {
    const info = whatIsKidsit();
    return [{ "@type": "Item", url: info.url, name: "Kidsit AI", description: info.summary, site: "kidsit.ai" } satisfies NlwebItem];
  }
  return hits.map(
    (h): NlwebItem => ({ "@type": "Item", url: h.url, name: h.title, description: h.description, site: "kidsit.ai" }),
  );
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const query = searchParams.get("query") ?? searchParams.get("q") ?? "";
  const lang = searchParams.get("lang");
  const items = toItems(query, lang);
  const wantsStream = searchParams.get("stream") === "1" || (req.headers.get("accept") ?? "").includes("text/event-stream");

  if (!wantsStream) {
    return Response.json(
      { "@context": "https://schema.org", query, results: items },
      { headers: { "Cache-Control": "public, max-age=60" } },
    );
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(`event: result\ndata: ${JSON.stringify({ query, results: items })}\n\n`));
      controller.enqueue(encoder.encode(`event: end\ndata: {}\n\n`));
      controller.close();
    },
  });
  return new Response(stream, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" },
  });
}

export const dynamic = "force-dynamic";
