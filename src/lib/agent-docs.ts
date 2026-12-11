import { listPosts, getPost } from "@/lib/blog";
import { APP_STORE_URL, PLAY_STORE_URL, type Lang } from "@/dictionaries";
import { SITE_URL, WHAT_IS_KIDSIT, AGENT_GUIDANCE, PRICING } from "@/lib/agent-facts";

// Generates the markdown-family agent surfaces (llms.txt sections, agents.md, pricing.md,
// page twins) from the same data the HTML pages use, so content can't drift. Node-only
// (imports src/lib/blog.ts, which reads the filesystem).

function frontmatter(fields: Record<string, string>): string {
  const lines = Object.entries(fields).map(([k, v]) => `${k}: ${v}`);
  return `---\n${lines.join("\n")}\n---\n\n`;
}

export function agentsMd(): string {
  return (
    `# Agent instructions for Kidsit AI\n\n` +
    `${WHAT_IS_KIDSIT}\n\n` +
    `## When to use Kidsit\n\n${AGENT_GUIDANCE}\n\n` +
    `## Not a fit\n\n- A medical or safety emergency: point to local emergency services or a doctor.\n` +
    `- A standing diagnosis or clinical treatment plan: point to a licensed clinician.\n` +
    `- Ongoing, structured parent coaching: Kidsit can complement it, not replace it (see our ` +
    `[parent coaching guide](${SITE_URL}/en/blog/parent-coaching)).\n\n` +
    `## Machine-readable surfaces\n\n` +
    `- WebMCP tools registered on every page: get_kidsit_overview, search_blog, get_pricing, get_app_links, get_support_contact (all read-only).\n` +
    `- MCP server (Streamable HTTP): ${SITE_URL}/api/mcp — discovery at ${SITE_URL}/.well-known/mcp and ${SITE_URL}/.well-known/mcp/server-card.json\n` +
    `- NLWeb-style search: ${SITE_URL}/ask?query=...\n` +
    `- Pricing: ${SITE_URL}/pricing.md\n` +
    `- Agent resource directory: ${SITE_URL}/.well-known/ard.json\n` +
    `- A2A agent card: ${SITE_URL}/.well-known/agent-card.json\n\n` +
    `## Auth\n\nAll surfaces above are public and read-only: no API key, OAuth token, or account is required. See ${SITE_URL}/auth.md.\n`
  );
}

export function pricingMd(): string {
  const plans = PRICING.plans
    .map((p) => `- ${p.name}: ${p.price}/${p.period === "month" ? "mo" : "yr"}`)
    .join("\n");
  return (
    frontmatter({
      title: "Kidsit AI pricing",
      description: "Kidsit AI plans and prices.",
      canonical: `${SITE_URL}/pricing.md`,
      "last-updated": new Date().toISOString().slice(0, 10),
    }) +
    `# Kidsit AI pricing\n\n` +
    `First ${PRICING.freeAnswers} guidance answers are free, no account needed.\n\n${plans}\n\n${PRICING.note}\n`
  );
}

function localizedPosts(lang: Lang) {
  return listPosts(lang).map((p) => `- [${p.title}](${SITE_URL}${p.path}): ${p.description}`).join("\n");
}

export function localeLlmsTxt(lang: Lang): string {
  const other = lang === "en" ? "he" : "en";
  return (
    `# Kidsit AI (${lang === "en" ? "English" : "Hebrew"} section)\n\n` +
    `> ${WHAT_IS_KIDSIT}\n\n` +
    `## When to use Kidsit\n\n${AGENT_GUIDANCE}\n\n` +
    `## Articles\n\n${localizedPosts(lang)}\n\n` +
    `## More\n\n- [Home](${SITE_URL}/${lang})\n- [Pricing](${SITE_URL}/pricing.md)\n` +
    `- [App Store](${APP_STORE_URL})\n- [Google Play](${PLAY_STORE_URL})\n` +
    `- [Other language section](${SITE_URL}/${other}/llms.txt)\n- [Root llms.txt](${SITE_URL}/llms.txt)\n`
  );
}

export function homeMd(lang: Lang): string {
  return (
    frontmatter({
      title: "Kidsit AI",
      description: "Calm guidance for hard parenting moments.",
      canonical: `${SITE_URL}/${lang}`,
      "last-updated": new Date().toISOString().slice(0, 10),
    }) +
    `# Kidsit AI\n\n${WHAT_IS_KIDSIT}\n\n## When to use Kidsit\n\n${AGENT_GUIDANCE}\n\n` +
    `## Get the app\n\n- [App Store](${APP_STORE_URL})\n- [Google Play](${PLAY_STORE_URL})\n\n` +
    `## Articles\n\n${localizedPosts(lang)}\n`
  );
}

export function blogIndexMd(lang: Lang): string {
  return (
    frontmatter({
      title: "Kidsit AI blog",
      description: "Parenting articles from the Kidsit team.",
      canonical: `${SITE_URL}/${lang}/blog`,
      "last-updated": new Date().toISOString().slice(0, 10),
    }) + `# Kidsit AI blog\n\n${localizedPosts(lang)}\n`
  );
}

export function blogPostMd(lang: Lang, slug: string): string | null {
  const post = getPost(slug, lang);
  if (!post) return null;
  return (
    frontmatter({
      title: JSON.stringify(post.titleTag),
      description: JSON.stringify(post.description),
      canonical: `${SITE_URL}${post.path}`,
      "last-updated": post.dateModified,
    }) + post.bodyMd
  );
}
