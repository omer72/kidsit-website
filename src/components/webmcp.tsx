"use client";

import { useEffect } from "react";
import { WHAT_IS_KIDSIT, PRICING, APP_LINKS, CONTACT, SITE_URL } from "@/lib/agent-facts";
import { TOOL_NAMES, toolMeta, type AgentToolName } from "@/lib/agent-tools-meta";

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

function shared(name: AgentToolName) {
  const { description, inputSchema, title } = toolMeta(name);
  return { name, description, inputSchema, annotations: { ...READ_ONLY, title } };
}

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
      ...shared(TOOL_NAMES.overview),
      execute: () => ({ summary: WHAT_IS_KIDSIT, url: `${SITE_URL}/en` }),
    });

    register({
      ...shared(TOOL_NAMES.searchBlog),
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
      ...shared(TOOL_NAMES.pricing),
      execute: () => PRICING,
    });

    register({
      ...shared(TOOL_NAMES.appLinks),
      execute: () => APP_LINKS,
    });

    register({
      ...shared(TOOL_NAMES.support),
      execute: () => CONTACT,
    });

    return () => {
      for (const off of unregisters) off();
    };
  }, []);

  return null;
}
