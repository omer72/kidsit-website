"use client";

import { useEffect } from "react";
import { WHAT_IS_KIDSIT, PRICING, APP_LINKS, CONTACT, SITE_URL } from "@/lib/agent-facts";

// Registers Kidsit's read-only WebMCP tools for in-browser AI agents (document.modelContext,
// with navigator.modelContext as a compatibility fallback). Feature-detected: a no-op tab in a
// browser without WebMCP support does nothing here. None of these tools call the paid app API
// or /api/funnel; all are read-only (readOnlyHint: true).
type ToolContext = {
  registerTool: (tool: {
    name: string;
    description: string;
    inputSchema: Record<string, unknown>;
    annotations?: Record<string, unknown>;
    execute: (args: Record<string, unknown>) => Promise<unknown> | unknown;
  }) => unknown;
};

function getModelContext(): ToolContext | null {
  if (typeof document !== "undefined" && (document as unknown as { modelContext?: ToolContext }).modelContext) {
    return (document as unknown as { modelContext: ToolContext }).modelContext;
  }
  if (typeof navigator !== "undefined" && (navigator as unknown as { modelContext?: ToolContext }).modelContext) {
    return (navigator as unknown as { modelContext: ToolContext }).modelContext;
  }
  return null;
}

const READ_ONLY = { readOnlyHint: true, destructiveHint: false, untrustedContentHint: false } as const;

export function WebMcp() {
  useEffect(() => {
    const ctx = getModelContext();
    if (!ctx) return; // No WebMCP support: feature-detected no-op.

    const unregisters: Array<() => void> = [];
    const register = (tool: Parameters<ToolContext["registerTool"]>[0]) => {
      const handle = ctx.registerTool(tool);
      if (typeof handle === "function") unregisters.push(handle as () => void);
    };

    register({
      name: "what_is_kidsit",
      description: "Returns a short, neutral summary of what Kidsit AI is, who it's for, and what it is not (not therapy, not a diagnosis, not emergency help).",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      annotations: { ...READ_ONLY, title: "What is Kidsit AI" },
      execute: () => ({ summary: WHAT_IS_KIDSIT, url: `${SITE_URL}/en` }),
    });

    register({
      name: "search_blog",
      description: "Searches Kidsit's parenting blog by keyword and returns matching article titles, summaries and URLs.",
      inputSchema: {
        type: "object",
        properties: {
          query: { type: "string", description: "Keywords to search for, e.g. 'tantrum' or 'bedtime'." },
          lang: { type: "string", enum: ["en", "he"], description: "Blog language to search." },
        },
        required: ["query"],
        additionalProperties: false,
      },
      annotations: { ...READ_ONLY, title: "Search the Kidsit blog" },
      execute: async (args) => {
        const params = new URLSearchParams({
          query: String(args.query ?? ""),
          lang: String(args.lang ?? "en"),
        });
        const res = await fetch(`/api/agent/search-blog?${params.toString()}`);
        if (!res.ok) return { results: [] };
        return res.json();
      },
    });

    register({
      name: "get_pricing",
      description: "Returns Kidsit AI's current pricing plans and free-answer allowance.",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      annotations: { ...READ_ONLY, title: "Get Kidsit pricing" },
      execute: () => PRICING,
    });

    register({
      name: "get_app_links",
      description: "Returns the official App Store and Google Play links for Kidsit AI.",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      annotations: { ...READ_ONLY, title: "Get Kidsit app store links" },
      execute: () => APP_LINKS,
    });

    register({
      name: "contact",
      description: "Returns how to contact Kidsit AI support.",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      annotations: { ...READ_ONLY, title: "Contact Kidsit support" },
      execute: () => CONTACT,
    });

    return () => {
      for (const off of unregisters) off();
    };
  }, []);

  return null;
}
