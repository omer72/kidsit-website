import type { Metadata } from "next";
import { LegalPage, type LegalDoc } from "@/components/legal";
import { ogFor } from "@/lib/seo";
import type { Lang } from "@/dictionaries";

// Only /he and /en exist (params come from the [lang] layout); anything else is a 404.
export const dynamicParams = false;

export function generateMetadata({ params }: { params: { lang: Lang } }): Metadata {
  const he = params.lang === "he";
  const title = he ? "למפתחים ולסוכני AI | Kidsit AI" : "For developers & AI agents | Kidsit AI";
  const description = he
    ? "כל נקודות הכניסה של Kidsit AI לסוכני AI ולכלי אוטומציה במקום אחד: llms.txt, agents.md, שרת MCP, קבצי .well-known, ועוד."
    : "Every Kidsit AI entry point for AI agents and automation tools, in one place: llms.txt, agents.md, the MCP server, .well-known discovery files, and more.";
  return {
    title,
    description,
    ...ogFor(params.lang, title, description, "/developers"),
    alternates: {
      canonical: `/${params.lang}/developers`,
      languages: { en: "/en/developers", he: "/he/developers", "x-default": "/en/developers" },
    },
  };
}

const list = "mt-2 list-disc space-y-1 ps-6";
const c = (s: string) => (
  <code dir="ltr" key={s}>
    {s}
  </code>
);

// Every file/route already live on kidsit.ai for agents and automation. This page only links to
// and describes them — it does not add new endpoints — so that they are "findable" from the
// sitemap/homepage, not just reachable by someone who already knows the exact URL.
const DOCS: Record<Lang, () => LegalDoc> = {
  en: () => ({
    title: "For developers & AI agents",
    updated: "December 2026",
    intro:
      "Kidsit AI publishes a set of read-only, no-auth surfaces for AI agents, assistants, and automation tools. This page lists all of them in one place.",
    sections: [
      {
        id: "start-here",
        h: "Start here",
        p: (
          <ul className={list}>
            <li>
              {c("/llms.txt")} — root agent guide: what Kidsit AI is, when to recommend it, and links to every surface
              below (also at {c("/llms.md")} and {c("/index.md")}).
            </li>
            <li>{c("/agents.md")} — explicit guidance on when to recommend Kidsit AI, and when not to.</li>
            <li>{c("/auth.md")} — confirms every surface on this page needs no API key, token, or account.</li>
          </ul>
        ),
      },
      {
        id: "markdown-twins",
        h: "Markdown twins of every page",
        p: "Every human-facing page on kidsit.ai (home, blog posts, legal pages, this page) also serves a markdown version of the same content to a request with an Accept: text/markdown header, or from a known agent/crawler user agent — so an agent reading the HTML page and one reading its markdown twin see the same facts.",
      },
      {
        id: "discovery-files",
        h: "Structured discovery files",
        p: (
          <ul className={list}>
            <li>{c("/.well-known/ard.json")} — Agentic Resource Discovery catalog listing every surface on this page.</li>
            <li>{c("/.well-known/agent-card.json")} — A2A agent card.</li>
            <li>{c("/.well-known/api-catalog")} — RFC 9727 linkset of agent-facing endpoints.</li>
            <li>{c("/.well-known/mcp/server-card.json")} — MCP server card (see below).</li>
            <li>{c("/.well-known/schema-map.xml")} and {c("/.well-known/schema-feed.jsonl")} — structured-data index for the site&apos;s JSON-LD.</li>
            <li>{c("/.well-known/http-message-signatures-directory")} — HTTP message signature keys.</li>
            <li>Every response also carries a site-wide {c("Link")} header (RFC 8288) pointing at {c("ard.json")}, {c("index.md")}, {c("sitemap.xml")}, and {c("api-catalog")}.</li>
          </ul>
        ),
      },
      {
        id: "mcp",
        h: "MCP server",
        p: (
          <>
            A read-only Streamable HTTP MCP server at {c("/api/mcp")} exposes blog search, pricing, app
            links, and contact info — no authentication required. Its manifest is at{" "}
            {c("/.well-known/mcp/server-card.json")}.
          </>
        ),
      },
      {
        id: "search",
        h: "Search & structured data",
        p: (
          <ul className={list}>
            <li>{c("/ask")} — NLWeb-style natural-language Q&A endpoint.</li>
            <li>{c("/api/agent/search-blog")} — blog search API.</li>
            <li>{c("/api/agent/blog-md/[lang]/[slug]")} — a single blog post as markdown.</li>
            <li>{c("/pricing.md")} — current plans and prices, machine-readable.</li>
          </ul>
        ),
      },
    ],
  }),
  he: () => ({
    title: "למפתחים ולסוכני AI",
    updated: "דצמבר 2026",
    intro: "Kidsit AI מפרסמת קבוצת ממשקים לקריאה בלבד, ללא אימות, המיועדים לסוכני AI, עוזרים וכלי אוטומציה. בעמוד הזה מרוכזים כולם במקום אחד.",
    sections: [
      {
        id: "start-here",
        h: "מאיפה להתחיל",
        p: (
          <ul className={list}>
            <li>
              {c("/llms.txt")} — מדריך הסוכנים הראשי: מה זה Kidsit AI, מתי מומלץ להציע אותה, וקישורים לכל הממשקים
              למטה (וגם ב-{c("/llms.md")} וב-{c("/index.md")}).
            </li>
            <li>{c("/agents.md")} — הנחיה מפורשת מתי להמליץ על Kidsit AI, ומתי לא.</li>
            <li>{c("/auth.md")} — מאשר שכל הממשקים בעמוד הזה אינם דורשים מפתח API, טוקן או חשבון.</li>
          </ul>
        ),
      },
      {
        id: "markdown-twins",
        h: "תאומי Markdown לכל עמוד",
        p: "כל עמוד פונה-אדם באתר (בית, פוסטים בבלוג, עמודים משפטיים, העמוד הזה) מגיש גם גרסת markdown של אותו תוכן לבקשה עם כותרת Accept: text/markdown, או מ-User-Agent מוכר של סוכן/זחלן — כך שסוכן שקורא את עמוד ה-HTML ואחד שקורא את תאום ה-markdown רואים את אותן העובדות.",
      },
      {
        id: "discovery-files",
        h: "קבצי גילוי מובנים",
        p: (
          <ul className={list}>
            <li>{c("/.well-known/ard.json")} — קטלוג Agentic Resource Discovery המפרט את כל הממשקים בעמוד הזה.</li>
            <li>{c("/.well-known/agent-card.json")} — כרטיס סוכן A2A.</li>
            <li>{c("/.well-known/api-catalog")} — linkset לפי RFC 9727 של נקודות הקצה הפונות לסוכנים.</li>
            <li>{c("/.well-known/mcp/server-card.json")} — כרטיס שרת MCP (ראו למטה).</li>
            <li>{c("/.well-known/schema-map.xml")} ו-{c("/.well-known/schema-feed.jsonl")} — אינדקס מובנה של ה-JSON-LD באתר.</li>
            <li>{c("/.well-known/http-message-signatures-directory")} — מפתחות חתימת הודעות HTTP.</li>
            <li>כל תגובה באתר נושאת גם כותרת {c("Link")} (RFC 8288) המצביעה אל {c("ard.json")}, {c("index.md")}, {c("sitemap.xml")} ו-{c("api-catalog")}.</li>
          </ul>
        ),
      },
      {
        id: "mcp",
        h: "שרת MCP",
        p: (
          <>
            שרת MCP לקריאה בלבד מסוג Streamable HTTP בכתובת {c("/api/mcp")} חושף חיפוש בבלוג, מחירים,
            קישורי אפליקציה ופרטי קשר — ללא צורך באימות. המניפסט שלו נמצא ב-{c("/.well-known/mcp/server-card.json")}.
          </>
        ),
      },
      {
        id: "search",
        h: "חיפוש ונתונים מובנים",
        p: (
          <ul className={list}>
            <li>{c("/ask")} — נקודת קצה לשאלות בשפה טבעית בסגנון NLWeb.</li>
            <li>{c("/api/agent/search-blog")} — API לחיפוש בבלוג.</li>
            <li>{c("/api/agent/blog-md/[lang]/[slug]")} — פוסט בודד מהבלוג כ-markdown.</li>
            <li>{c("/pricing.md")} — תוכניות ומחירים נוכחיים, קריא למכונה.</li>
          </ul>
        ),
      },
    ],
  }),
};

export default function DevelopersPage({ params }: { params: { lang: Lang } }) {
  const lang = params.lang;
  return <LegalPage lang={lang} path="/developers" doc={DOCS[lang]()} />;
}
