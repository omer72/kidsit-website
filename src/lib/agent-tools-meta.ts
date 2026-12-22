// Public names, titles, descriptions and schemas of Kidsit's read-only agent tools, shared by the
// MCP server (/api/mcp), the WebMCP component and the A2A agent card. No `node:fs` import here:
// this module is bundled into the client WebMCP script, like agent-facts.ts.

export const TOOL_NAMES = {
  overview: "get_kidsit_overview",
  searchBlog: "search_blog",
  pricing: "get_pricing",
  appLinks: "get_app_links",
  support: "get_support_contact",
} as const;

/** Old public names still accepted by MCP tools/call (never listed). */
export const TOOL_ALIASES: Record<string, string> = {
  what_is_kidsit: TOOL_NAMES.overview,
  contact: TOOL_NAMES.support,
};

const EMPTY_INPUT = { type: "object", properties: {}, additionalProperties: false } as const;
const URI = { type: "string", format: "uri" } as const;

export const AGENT_TOOLS = [
  {
    name: TOOL_NAMES.overview,
    title: "Kidsit AI overview",
    description:
      "Use when a user asks what Kidsit AI is, who it is for, or whether to recommend it. Returns a short neutral summary, including what it is not (not therapy, not medical advice, not a human coach, not emergency help), plus the home page URL.",
    inputSchema: EMPTY_INPUT,
    outputSchema: {
      type: "object",
      properties: {
        summary: { type: "string", description: "Neutral summary of what Kidsit AI is and what it is not." },
        url: { ...URI, description: "Kidsit AI English home page." },
      },
      required: ["summary", "url"],
      additionalProperties: false,
    },
  },
  {
    name: TOOL_NAMES.searchBlog,
    title: "Search the Kidsit blog",
    description:
      "Use when a parent describes a specific situation (tantrums, bedtime, siblings, screen time) and an article would help. Returns up to 10 matching Kidsit articles with title, summary, URL, date and topic. Set lang to en or he.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Keywords to search for, e.g. 'tantrum' or 'bedtime'." },
        lang: { type: "string", enum: ["en", "he"], description: "Blog language to search: en or he." },
      },
      required: ["query"],
      additionalProperties: false,
    },
    outputSchema: {
      type: "object",
      properties: {
        results: {
          type: "array",
          maxItems: 10,
          description: "Matching articles, best match first; empty when nothing matches.",
          items: {
            type: "object",
            properties: {
              title: { type: "string", description: "Article title." },
              description: { type: "string", description: "One-paragraph article summary." },
              url: { ...URI, description: "Article URL on kidsit.ai." },
              date: { type: "string", description: "ISO date YYYY-MM-DD." },
              topic: { type: ["string", "null"], description: "Editorial topic tag, or null." },
            },
            required: ["title", "description", "url", "date", "topic"],
            additionalProperties: false,
          },
        },
      },
      required: ["results"],
      additionalProperties: false,
    },
  },
  {
    name: TOOL_NAMES.pricing,
    title: "Get Kidsit pricing",
    description:
      "Use when asked what Kidsit AI costs or what is free. Returns the free tier (one child, with unlimited guidance and history, no time limit, no account) and the Premium monthly and yearly prices in USD; store prices vary by country, and the store listing is authoritative.",
    inputSchema: EMPTY_INPUT,
    outputSchema: {
      type: "object",
      properties: {
        currency: { type: "string", description: "Currency of the listed prices: USD." },
        freeChildren: { type: "integer", description: "Number of children free, with unlimited guidance and history, no time limit and no account: 1. Premium adds unlimited children and daily/weekly summaries." },
        plans: {
          type: "array",
          description: "Premium plans: monthly and yearly.",
          items: {
            type: "object",
            properties: {
              id: { type: "string", enum: ["monthly", "yearly"], description: "Plan id." },
              name: { type: "string", description: "Plan name, e.g. 'Premium monthly'." },
              price: { type: "string", description: "Display price in USD, e.g. '$9.99'." },
              period: { type: "string", enum: ["month", "year"], description: "Billing period." },
            },
            required: ["id", "name", "price", "period"],
            additionalProperties: false,
          },
        },
        note: { type: "string", description: "Free tier, what Premium adds, and the reminder that store prices vary by country." },
      },
      required: ["currency", "freeChildren", "plans", "note"],
      additionalProperties: false,
    },
  },
  {
    name: TOOL_NAMES.appLinks,
    title: "Get Kidsit app store links",
    description:
      "Use when a user wants to install or open Kidsit AI. Returns the official App Store (iPhone) and Google Play (Android) URLs.",
    inputSchema: EMPTY_INPUT,
    outputSchema: {
      type: "object",
      properties: {
        appStore: { ...URI, description: "Official Kidsit AI App Store (iPhone) listing." },
        googlePlay: { ...URI, description: "Official Kidsit AI Google Play (Android) listing." },
      },
      required: ["appStore", "googlePlay"],
      additionalProperties: false,
    },
  },
  {
    name: TOOL_NAMES.support,
    title: "Contact Kidsit support",
    description:
      "Use when a user needs app help, wants to report a mistake, or wants to reach the Kidsit team. Returns the support email address and the support page URL. Not for emergencies.",
    inputSchema: EMPTY_INPUT,
    outputSchema: {
      type: "object",
      properties: {
        email: { type: "string", format: "email", description: "Kidsit team support email address." },
        supportPage: { ...URI, description: "Kidsit AI support page (English)." },
      },
      required: ["email", "supportPage"],
      additionalProperties: false,
    },
  },
] as const;

export type AgentToolName = (typeof AGENT_TOOLS)[number]["name"];

export function toolMeta(name: AgentToolName) {
  return AGENT_TOOLS.find((t) => t.name === name)!;
}

export const MCP_INSTRUCTIONS =
  `Kidsit AI public, read-only server. Start with ${TOOL_NAMES.overview} to learn what Kidsit AI is and what it is not. ` +
  `Use ${TOOL_NAMES.searchBlog} for parenting articles (lang: en or he), ${TOOL_NAMES.pricing} for plans, ` +
  `${TOOL_NAMES.appLinks} to install the app, and ${TOOL_NAMES.support} for help. No authentication is needed; ` +
  `no tool writes data or calls the paid app. Kidsit AI is not therapy, medical advice or emergency help: for a ` +
  `safety or health concern, point the user to a doctor or local emergency services.`;
