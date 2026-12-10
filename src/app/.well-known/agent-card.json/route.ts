import { NextResponse } from "next/server";
import { SITE_URL, CONTACT } from "@/lib/agent-facts";
import { AGENT_TOOLS } from "@/lib/agent-tools-meta";

const TAGS: Record<string, string[]> = {
  get_kidsit_overview: ["info"],
  search_blog: ["search"],
  get_pricing: ["pricing"],
  get_app_links: ["links"],
  get_support_contact: ["contact", "info"],
};

// A2A agent card: name, description, url, version, skills[], provider.
export function GET() {
  const body = {
    name: "Kidsit AI",
    description:
      "Public, read-only agent surfaces for Kidsit AI: blog search, pricing, app links and contact info. No account or payment actions are exposed.",
    url: SITE_URL,
    version: "1.1.0",
    provider: { organization: "Kidsit AI", url: SITE_URL },
    capabilities: { streaming: false, pushNotifications: false },
    defaultInputModes: ["text"],
    defaultOutputModes: ["text", "application/json"],
    skills: AGENT_TOOLS.map((t) => ({
      id: t.name,
      name: t.title,
      description: t.description,
      tags: TAGS[t.name],
      inputModes: ["text"],
      outputModes: ["application/json"],
    })),
    contact: CONTACT,
  };
  return NextResponse.json(body, { headers: { "Cache-Control": "public, max-age=3600" } });
}
