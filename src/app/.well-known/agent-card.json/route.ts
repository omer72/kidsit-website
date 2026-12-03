import { NextResponse } from "next/server";
import { SITE_URL, CONTACT } from "@/lib/agent-facts";

// A2A agent card: name, description, url, version, skills[], provider.
export function GET() {
  const body = {
    name: "Kidsit AI",
    description:
      "Public, read-only agent surfaces for Kidsit AI: blog search, pricing, app links and contact info. No account or payment actions are exposed.",
    url: SITE_URL,
    version: "1.0.0",
    provider: { organization: "Kidsit AI", url: SITE_URL },
    capabilities: { streaming: false, pushNotifications: false },
    defaultInputModes: ["text"],
    defaultOutputModes: ["text", "application/json"],
    skills: [
      {
        id: "what_is_kidsit",
        name: "What is Kidsit",
        description: "Returns a short, neutral summary of what Kidsit AI is and isn't.",
        tags: ["info"],
      },
      {
        id: "search_blog",
        name: "Search the Kidsit blog",
        description: "Keyword search over Kidsit's parenting articles.",
        tags: ["search"],
      },
      {
        id: "get_pricing",
        name: "Get pricing",
        description: "Current Kidsit AI plans and prices.",
        tags: ["pricing"],
      },
      {
        id: "get_app_links",
        name: "Get app links",
        description: "App Store and Google Play links for Kidsit AI.",
        tags: ["links"],
      },
      {
        id: "contact",
        name: "Contact",
        description: "How to contact Kidsit AI support.",
        tags: ["contact", "info"],
        inputModes: ["text"],
        outputModes: ["application/json"],
      },
    ],
    contact: CONTACT,
  };
  return NextResponse.json(body, { headers: { "Cache-Control": "public, max-age=3600" } });
}
