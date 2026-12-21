import {
  APP_STORE_PROVIDER_TOKEN as APP_STORE_PROVIDER_TOKEN_CONSTANT,
  APP_STORE_URL,
  APP_STORE_URL_IL,
  PLAY_STORE_URL,
} from "../dictionaries";
import { MAX_VALUE, token, type Touch } from "./attribution";

export const ANDROID_PACKAGE = "ai.kidsit.app";
/** The origin the app claims (iOS applinks:kidsit.ai, Android autoVerify filter). www.kidsit.ai is NOT claimed. */
export const APP_LINK_ORIGIN = "https://kidsit.ai";

/**
 * The one place that builds clickable App Store / Google Play links. Every store button and every
 * store link in a blog post goes through storeHref(); JSON-LD keeps the clean APP_STORE_URL / PLAY_STORE_URL.
 *
 * Server-rendered (default, and for "direct" visitors after hydration):
 *   App Store  ?pt=<token>&ct=<lang>-<page>[-<pl>]&mt=8      e.g. he-home-hero, en-kidsit-vs-chatgpt-bar
 *   Play       referrer = utm_source=kidsit.ai&utm_medium=<home|blog>&utm_campaign=<lang>-<page>&utm_content=<placement>
 * With a detected first touch (client only, see components/store-attribution.tsx):
 *   organic    ct = <source>-<default ct>                   e.g. ai-chatgpt-en-kidsit-vs-chatgpt
 *              Play utm_source=<source>, utm_medium/utm_campaign/utm_content as default
 *   paid       ct = ad-<source>-<utm_campaign>[-<lang>]     e.g. ad-google-spring_sale-he
 *              Play carries the landing utm set (source, medium, campaign, content) and gclid when allowed
 * ct is at most 40 characters (App Store Connect limit), cut on the variable part, never ending in a separator.
 */
export type StoreMedium = "blog" | "home";
export type StoreKind = "apple" | "play";
/** Where on the page the button sits. ct shortens pricing_free/pricing_premium to "pricing" and drops "article".
 *  banner = the Android install banner and the iOS Smart App Banner, inline = the in-article call to action, qr = the desktop QR code,
 *  nav = the header "try it free" button, which goes through the smart link /app. */
export type StorePlacement = "hero" | "pricing_free" | "pricing_premium" | "article" | "bar" | "banner" | "inline" | "qr" | "nav";
export type StoreLink = {
  medium: StoreMedium;
  lang: "he" | "en";
  /** Page token: HOME_PAGE, BLOG_INDEX_PAGE or the post slug. */
  page: string;
  placement: StorePlacement;
};

export const STORE_UTM_SOURCE = "kidsit.ai";
/** App Store Connect cuts campaign tokens (ct) longer than 40 characters. */
export const APP_STORE_CT_MAX = 40;
export const HOME_PAGE = "home";
export const BLOG_INDEX_PAGE = "blog-index";

const PL_CT: Record<StorePlacement, string> = {
  hero: "hero",
  pricing_free: "pricing",
  pricing_premium: "pricing",
  article: "",
  bar: "bar",
  banner: "banner",
  inline: "inline",
  qr: "qr",
  nav: "nav",
};

/** The fixed provider token from src/dictionaries.ts; only digits are accepted, anything else counts as empty (pt left out). */
export function resolveProviderToken(t: string = APP_STORE_PROVIDER_TOKEN_CONSTANT): string {
  const s = t.trim();
  return /^\d+$/.test(s) ? s : "";
}

/** Lowercase [a-z0-9._-] only, no leading/trailing separators, at most `max` characters; never empty. */
export function campaignToken(campaign: string, max = Infinity): string {
  return token(campaign, max) || "site";
}

/**
 * prefix-variable-suffix-optional, at most `max` chars. The variable part is cut first (it keeps ≥ 3 chars);
 * if that is not enough, `optional` is dropped, then `suffix`. Never ends in a separator.
 */
function fit(prefix: string, variable: string, suffix: string, max: number, optional = ""): string {
  const join = (...p: string[]) => p.filter(Boolean).join("-");
  const full = join(prefix, variable, suffix, optional);
  if (full.length <= max) return full;
  for (const [suf, opt] of [[suffix, optional], [suffix, ""], ["", ""]]) {
    const fixed = join(prefix, suf, opt).length + 1; // +1 for the separator before the variable part
    const v = token(variable, max - fixed);
    if (max - fixed >= 3 && v) return join(prefix, v, suf, opt);
  }
  return token(prefix, max);
}

/**
 * HE/EN posts that use different slugs but should share one App Store `ct` and
 * Play `utm_campaign` (the English slug, no lang prefix). Other pages stay
 * <lang>-<page> from the later store-attribution change.
 */
const SHARED_STORE_CAMPAIGN: Record<string, string> = {
  "lo-rotze-leneshek-et-savta": "toddler-wont-hug-relatives",
  "toddler-wont-hug-relatives": "toddler-wont-hug-relatives",
  "bimkom-iyumim": "instead-of-threats",
  "instead-of-threats": "instead-of-threats",
  "yeled-mitparek-bematanot": "toddler-meltdown-opening-presents",
  "toddler-meltdown-opening-presents": "toddler-meltdown-opening-presents",
  "siyutim-ba-layla": "toddler-nightmares",
  "toddler-nightmares": "toddler-nightmares",
  "yeled-lo-rotze-lelechet-lebeit-sefer": "child-wont-go-to-school",
  "child-wont-go-to-school": "child-wont-go-to-school",
  "lachatz-boker": "morning-rush-without-yelling",
  "morning-rush-without-yelling": "morning-rush-without-yelling",
  "yeled-lo-rotze-lishon": "child-wont-go-to-sleep",
  "child-wont-go-to-sleep": "child-wont-go-to-sleep",
};

function sharedCampaign(page: string): string | undefined {
  const v = SHARED_STORE_CAMPAIGN[page];
  return v ? campaignToken(v) : undefined;
}

/** Play utm_campaign, and the page token used in default ct. */
function defaultCampaign(link: StoreLink): string {
  return sharedCampaign(link.page) ?? `${link.lang}-${campaignToken(link.page)}`;
}

/** Default ct: <lang>-<page>[-<pl>], page cut first so lang and placement survive.
 *  Shared-campaign posts use <campaign>[-<pl>] with no lang prefix, so both languages match. */
export function defaultCt(link: StoreLink): string {
  const shared = sharedCampaign(link.page);
  if (shared) return fit("", shared, PL_CT[link.placement], APP_STORE_CT_MAX);
  return fit(link.lang, token(link.page, 200) || "site", PL_CT[link.placement], APP_STORE_CT_MAX);
}

export function ctFor(link: StoreLink, touch?: Touch | null): string {
  if (!touch || touch.source === "direct") return defaultCt(link);
  if (touch.paid) {
    // ad-<source>-<campaign>[-<lang>]: source ≤ 12 chars; campaign falls back to the page token; lang only if it fits.
    const src = token(touch.source, 12) || "other";
    const utmCamp = token(touch.utm_campaign ?? "", 200);
    const camp = utmCamp || defaultCampaign(link);
    return fit(`ad-${src}`, camp, "", APP_STORE_CT_MAX, utmCamp ? link.lang : "");
  }
  // organic source: <source>-<lang>-<page>[-<pl>], page cut first.
  const src = token(touch.source, 16) || "other";
  return fit(`${src}-${link.lang}`, sharedCampaign(link.page) || token(link.page, 200) || "site", PL_CT[link.placement], APP_STORE_CT_MAX);
}

export function playReferrer(link: StoreLink, touch?: Touch | null, opts: { includeClickId?: boolean } = {}): string {
  const q = new URLSearchParams();
  const campaign = defaultCampaign(link);
  if (touch && touch.source !== "direct" && touch.paid) {
    const clip = (v: string) => v.slice(0, MAX_VALUE);
    q.set("utm_source", clip(touch.utm_source ?? touch.source));
    q.set("utm_medium", clip(touch.utm_medium ?? "paid"));
    q.set("utm_campaign", clip(touch.utm_campaign ?? campaign));
    q.set("utm_content", clip(touch.utm_content ?? link.placement));
    if (opts.includeClickId && touch.gclid) q.set("gclid", touch.gclid);
  } else {
    q.set("utm_source", touch && touch.source !== "direct" ? touch.source : STORE_UTM_SOURCE);
    q.set("utm_medium", link.medium);
    q.set("utm_campaign", campaign);
    q.set("utm_content", link.placement);
  }
  return q.toString();
}

export function playStoreHref(
  link: StoreLink,
  touch?: Touch | null,
  opts: { includeClickId?: boolean } = {},
  base: string = PLAY_STORE_URL,
): string {
  const url = new URL(base);
  url.searchParams.set("referrer", playReferrer(link, touch, opts)); // keeps id= / hl=; the referrer is encoded once more as a whole
  return url.toString();
}

/**
 * Storefront for clickable App Store links: the Hebrew pages address an Israeli audience, so they open the Israeli
 * storefront (/il/). English pages keep /us/. JSON-LD, llms.txt and the agent docs keep the clean APP_STORE_URL (/us/).
 */
export function appStoreBase(lang: "he" | "en"): string {
  return lang === "he" ? APP_STORE_URL_IL : APP_STORE_URL;
}

export function appStoreHref(
  link: StoreLink,
  touch?: Touch | null,
  providerToken: string = resolveProviderToken(),
  base: string = appStoreBase(link.lang),
): string {
  const url = new URL(base);
  const q = new URLSearchParams();
  url.searchParams.forEach((v, k) => {
    if (k !== "pt" && k !== "ct" && k !== "mt") q.append(k, v);
  });
  if (providerToken) q.set("pt", providerToken);
  q.set("ct", ctFor(link, touch));
  q.set("mt", "8"); // 8 = iOS apps
  url.search = q.toString();
  return url.toString();
}

export function storeHref(kind: StoreKind, link: StoreLink, touch?: Touch | null, opts: { includeClickId?: boolean } = {}): string {
  return kind === "apple" ? appStoreHref(link, touch) : playStoreHref(link, touch, opts);
}

/** data-* attributes that let the client re-build a link (store-attribution.tsx). Same keys in JSX and in blog HTML. */
export function storeLinkData(kind: StoreKind, link: StoreLink): Record<string, string> {
  return {
    "data-store": kind,
    "data-store-medium": link.medium,
    "data-store-lang": link.lang,
    "data-store-page": link.page,
    "data-store-placement": link.placement,
  };
}

const MEDIUMS: StoreMedium[] = ["blog", "home"];
const PLACEMENTS: StorePlacement[] = ["hero", "pricing_free", "pricing_premium", "article", "bar", "banner", "inline", "qr", "nav"];

/** Read the data-* attributes back; null if anything is missing or unknown. */
export function storeLinkFromData(get: (name: string) => string | null): { kind: StoreKind; link: StoreLink } | null {
  const kind = get("data-store");
  const medium = get("data-store-medium") as StoreMedium | null;
  const lang = get("data-store-lang");
  const page = get("data-store-page");
  const placement = get("data-store-placement") as StorePlacement | null;
  if ((kind !== "apple" && kind !== "play") || !medium || !MEDIUMS.includes(medium)) return null;
  if ((lang !== "he" && lang !== "en") || !page || !placement || !PLACEMENTS.includes(placement)) return null;
  return { kind, link: { medium, lang, page, placement } };
}

/** App Store numeric id, read from APP_STORE_URL (…/id6769443099). */
export function appStoreId(base: string = APP_STORE_URL): string {
  return /\/id(\d+)/.exec(base)?.[1] ?? "";
}

/**
 * Content of the iOS Smart App Banner meta tag (<meta name="apple-itunes-app">) for one page:
 * app-argument = the page's own URL (handed to the app when the banner opens it),
 * affiliate-data = pt + the same ct the page's store buttons use, with placement "banner" (e.g. he-hetkefei-zaam-gil-3-banner).
 * Safari ignores app-argument it cannot parse as a URL, so only an absolute https URL is passed.
 */
export function smartBannerContent(link: StoreLink, pageUrl: string, providerToken: string = resolveProviderToken()): string {
  const parts = [`app-id=${appStoreId()}`];
  if (/^https:\/\/[^\s,]+$/.test(pageUrl)) parts.push(`app-argument=${pageUrl}`);
  const aff = new URLSearchParams();
  if (providerToken) aff.set("pt", providerToken);
  aff.set("ct", ctFor({ ...link, placement: "banner" }));
  parts.push(`affiliate-data=${aff.toString()}`);
  return parts.join(", ");
}


// ---------------------------------------------------------------------------------------------------------------
// Open the app when it is installed (Android). The app (kidsai-app 1.0.18) claims https://kidsit.ai/he/blog/*,
// /en/blog/* and /app as App Links. A plain https link on a kidsit.ai page does not reliably open it (same-site
// navigation stays in the browser), so on Android browsers that support it, Play buttons become an intent:// link:
// installed → the app opens at https://kidsit.ai/app?l&p&ct&utm_* (the app stores those as its attribution);
// not installed (or an older app without the filter) → the browser follows S.browser_fallback_url, which is the
// normal Play link with the same referrer. The server-rendered href stays the plain Play link.
// ---------------------------------------------------------------------------------------------------------------

/** In-app browsers and WebViews where intent:// is unreliable (ERR_UNKNOWN_URL_SCHEME, or the fallback is ignored). */
const NO_INTENT_UA =
  /; wv\)|\bVersion\/\d|FBAN|FBAV|FB_IAB|FBIOS|Instagram|\bLine\/|Snapchat|musical_ly|BytedanceWebview|TikTok|LinkedInApp|Twitter|Pinterest|MicroMessenger|Telegram|DuckDuckGo|GSA\/|Firefox|OPR\/|OPT\/|YaBrowser|UCBrowser|Puffin|KAKAOTALK|NAVER/i;

/** Android Chrome (also Custom Tabs, Edge, Samsung Internet): intent:// with a browser fallback is supported. */
export function androidIntentEligible(ua: string): boolean {
  if (!/Android/i.test(ua) || NO_INTENT_UA.test(ua)) return false;
  return /\b(Chrome|SamsungBrowser|EdgA)\/\d+/.test(ua);
}

/** Query for https://kidsit.ai/app: page + attribution, the same values the Play referrer carries (no click ids). */
export function appOpenQuery(link: StoreLink, touch?: Touch | null): URLSearchParams {
  const q = new URLSearchParams({ l: link.lang, p: campaignToken(link.page, 80) });
  q.set("ct", ctFor(link, touch));
  new URLSearchParams(playReferrer(link, touch)).forEach((v, k) => q.set(k, v));
  return q;
}

/** https://kidsit.ai/app?… (what the app is opened with). */
export function appOpenUrl(link: StoreLink, touch?: Touch | null): string {
  return `${APP_LINK_ORIGIN}/app?${appOpenQuery(link, touch).toString()}`;
}

/**
 * intent://kidsit.ai/app?…#Intent;scheme=https;package=ai.kidsit.app;S.browser_fallback_url=<Play link>;end
 * `fallback` is the normal Play store link (with the referrer), used when the app is not installed.
 */
export function androidIntentHref(link: StoreLink, touch?: Touch | null, opts: { includeClickId?: boolean } = {}): string {
  const fallback = playStoreHref(link, touch, opts);
  const u = new URL(appOpenUrl(link, touch));
  return `intent://${u.host}${u.pathname}${u.search}#Intent;scheme=https;package=${ANDROID_PACKAGE};S.browser_fallback_url=${encodeURIComponent(fallback)};end`;
}

/** The href a store link should have in this browser: Play links become intent links on eligible Android browsers. */
export function storeHrefFor(kind: StoreKind, link: StoreLink, ua: string, touch?: Touch | null, opts: { includeClickId?: boolean } = {}): string {
  if (kind === "play" && androidIntentEligible(ua)) return androidIntentHref(link, touch, opts);
  return storeHref(kind, link, touch, opts);
}

/** /app?ct=… override: a campaign token the caller chose (≤ 40 chars, [a-z0-9._-]); null if empty after cleaning. */
export function cleanCampaignParam(raw: string | null, max = APP_STORE_CT_MAX): string | null {
  return raw ? token(raw, max) || null : null;
}
