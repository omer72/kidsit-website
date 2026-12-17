// The fixed UTM template for every Kidsit link we share (posts, videos, groups, newsletters, partners).
// See docs/utm.md. Links point at the smart link https://kidsit.ai/app (src/app/app/route.ts), which sends an
// iPhone to the App Store with the ct campaign token and an Android phone to Google Play with the utm_* values in
// the install referrer; with the app installed it opens the app (Universal Link / App Link) and the app reads the
// same parameters.
import { APP_STORE_CT_MAX } from "./store-links";

export const UTM_SOURCES = [
  "instagram", "tiktok", "facebook", "whatsapp", "youtube", "reddit", "google", "newsletter", "kidsit.ai",
] as const;
export const UTM_MEDIUMS = ["social", "video", "community", "paid_social", "cpc", "email", "referral", "site"] as const;

/** Lowercase token, the same shape the app and /api/funnel accept for a source (≤ 40). */
export const UTM_TOKEN_RE = /^[a-z0-9][a-z0-9_.-]{0,39}$/;
/** partner-<name> is allowed as a source on top of the fixed list. */
export const PARTNER_SOURCE_RE = /^partner-[a-z0-9][a-z0-9_.-]{0,31}$/;
/** <yymm>-<topic>, e.g. 2612-gift-meltdown. */
export const UTM_CAMPAIGN_RE = /^[0-9]{4}-[a-z0-9][a-z0-9_.-]{0,34}$/;
/** <lang>-<format>-<nn>, e.g. he-reel-01. */
export const UTM_CONTENT_RE = /^(he|en)-[a-z0-9]+(?:_[a-z0-9]+)*-[0-9]{2}$/;

export type CampaignLinkInput = {
  lang: "he" | "en";
  /** Post slug, "home" or "blog-index". */
  page: string;
  source: string;
  medium: string;
  campaign: string;
  content: string;
};

export type UtmIssue = { field: keyof CampaignLinkInput; code: string };

export function validateCampaignLink(input: CampaignLinkInput): UtmIssue[] {
  const issues: UtmIssue[] = [];
  if (input.lang !== "he" && input.lang !== "en") issues.push({ field: "lang", code: "invalid" });
  if (!/^[a-z0-9][a-z0-9_.-]{0,79}$/.test(input.page)) issues.push({ field: "page", code: "invalid" });
  if (!((UTM_SOURCES as readonly string[]).includes(input.source) || PARTNER_SOURCE_RE.test(input.source)))
    issues.push({ field: "source", code: "not_in_template" });
  if (!(UTM_MEDIUMS as readonly string[]).includes(input.medium)) issues.push({ field: "medium", code: "not_in_template" });
  if (!UTM_CAMPAIGN_RE.test(input.campaign)) issues.push({ field: "campaign", code: "expected_yymm-topic" });
  if (!UTM_CONTENT_RE.test(input.content)) issues.push({ field: "content", code: "expected_lang-format-nn" });
  return issues;
}

/** App Store campaign token: <source>-<campaign>, at most 40 characters, never ending in a separator. */
export function appStoreCt(source: string, campaign: string): string {
  return `${source}-${campaign}`.slice(0, APP_STORE_CT_MAX).replace(/[-._]+$/, "");
}

/** The one shareable link for a placement. Throws on input outside the template. */
export function buildCampaignLink(input: CampaignLinkInput): string {
  const issues = validateCampaignLink(input);
  if (issues.length) throw new Error("campaign link outside the UTM template: " + issues.map((i) => `${i.field}:${i.code}`).join(", "));
  const q = new URLSearchParams({
    l: input.lang,
    p: input.page,
    utm_source: input.source,
    utm_medium: input.medium,
    utm_campaign: input.campaign,
    utm_content: input.content,
    ct: appStoreCt(input.source, input.campaign),
  });
  return `https://kidsit.ai/app?${q.toString()}`;
}
