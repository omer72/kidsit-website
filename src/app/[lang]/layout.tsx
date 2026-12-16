import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { NagishLi } from "@/components/nagishli";
import { CookieConsent } from "@/components/cookie-consent";
import { Analytics } from "@/components/analytics";
import { AndroidInstallBanner } from "@/components/android-install-banner";
import { StoreAttribution } from "@/components/store-attribution";
import { MetaPixelPageView } from "@/components/meta-pixel-pageview";
import { WebMcp } from "@/components/webmcp";
import { META_PIXEL_BOOTSTRAP } from "@/lib/meta-pixel-bootstrap";
import { ogFor } from "@/lib/seo";
import { appStoreId } from "@/lib/store-links";
import { dictionaries, LANGS, type Lang } from "@/dictionaries";
import { colors } from "@/colors";
import "../globals.css";

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

// No `dynamicParams = false` here: it would also apply to [...missing] and turn every unknown /he/... or /en/... URL
// into Next's bare global 404. The middleware only lets /he/... and /en/... reach this layout; the guard below is a backstop.
const isLang = (l: string): l is Lang => (LANGS as readonly string[]).includes(l);

export function generateMetadata({ params }: { params: { lang: Lang } }): Metadata {
  if (!isLang(params.lang)) notFound();
  const t = dictionaries[params.lang].meta;
  return {
    metadataBase: new URL("https://kidsit.ai"),
    title: t.title,
    description: t.description,
    alternates: {
      canonical: `/${params.lang}`,
      languages: { en: "/en", he: "/he", "x-default": "/en" },
    },
    // Fallback for pages without their own banner (legal, about, …). Home, blog index and posts set their own
    // `other` (page-level metadata replaces this key, so there is never a second tag): see smartBannerContent().
    other: { "apple-itunes-app": `app-id=${appStoreId()}` },
    ...ogFor(params.lang, t.title, t.description, ""),
  };
}

export const viewport: Viewport = { themeColor: colors.paper };

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: { lang: Lang };
}>) {
  if (!isLang(params.lang)) notFound();
  const t = dictionaries[params.lang];
  const he = params.lang === "he";
  // Separate modules so /en never preloads Hebrew font files (and /he never Nunito).
  const fontClass = (he ? await import("./fonts-he") : await import("./fonts-en")).fontClass;
  return (
    // suppressHydrationWarning: the inline script below adds "js" before React hydrates
    <html lang={params.lang} dir={t.dir} className="scroll-smooth overflow-x-clip" suppressHydrationWarning>
      <head>
        <link rel="ard" href="/.well-known/ard.json" />
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js')",
          }}
        />
        {/* Consent Mode v2 defaults denied before any Google tag; gtag.js loads only after accept (see Analytics). */}
        <script id="consent-defaults" dangerouslySetInnerHTML={{ __html: `(function(){window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',functionality_storage:'denied',personalization_storage:'denied',security_storage:'granted',wait_for_update:500});})();` }} />
        {/* Show the prerendered consent banner from first paint when no valid choice is stored (v1, 12 months). */}
        <script id="consent-needed" dangerouslySetInnerHTML={{ __html: `try{var c=JSON.parse(localStorage.getItem('kidsit-consent')||'null');if(!c||c.v!==1||!c.ts||Date.now()-Date.parse(c.ts)>31536e6)document.documentElement.classList.add('consent-needed')}catch(e){document.documentElement.classList.add('consent-needed')}` }} />
        {/* Android install banner: flag it before first paint (Android UA, not closed this session) so the
            server-rendered banner is visible from the start instead of being inserted after hydration (CLS). */}
        <script id="android-banner" dangerouslySetInnerHTML={{ __html: `try{var a=/Android/i.test(navigator.userAgent),c=false;try{c=sessionStorage.getItem('kidsit-android-banner-closed')==='1'}catch(e){}if(a&&!c)document.documentElement.classList.add('android-banner')}catch(e){}` }} />
        {/* Meta Pixel in <head> (plain script: next/script afterInteractive injects into body).
            The library is inserted only after analytics consent. No noscript image, which would send a hit before a choice. */}
        <script id="meta-pixel" dangerouslySetInnerHTML={{ __html: META_PIXEL_BOOTSTRAP }} />
      </head>
      <body
        className={`${fontClass} overflow-x-clip bg-paper font-body text-ink antialiased`}
        style={{ "--font-body": he ? "var(--font-rubik)" : "var(--font-nunito)" } as React.CSSProperties}
      >
        <AndroidInstallBanner lang={params.lang} />
        <WebMcp />
        {children}
        <NagishLi lang={params.lang} />
        <CookieConsent lang={params.lang} />
        {/* Blog install bar: publish the consent banner's height as --consent-h right after the banner is parsed,
            before first paint, so the bar sits directly above the banner from the start (no jump from the 260px
            fallback). Later size changes are tracked by a ResizeObserver; closing the banner is handled by the
            consent-needed/consent-showing classes, which the bar's CSS requires. */}
        <script id="consent-h" dangerouslySetInnerHTML={{ __html: `try{var d=document.documentElement,b=document.querySelector('.consent-banner');if(b){var m=function(){if(b.offsetHeight>0)d.style.setProperty('--consent-h',b.offsetHeight+'px')};m();if(window.ResizeObserver){new ResizeObserver(m).observe(b)}if(document.fonts&&document.fonts.ready){document.fonts.ready.then(m)}}}catch(e){}` }} />
        <Analytics />
        <StoreAttribution />
        <MetaPixelPageView />
      </body>
    </html>
  );
}
