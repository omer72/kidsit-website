import { MotionRoot } from "@/components/motion";
import { Navbar } from "@/components/navbar";
import { Hero } from "@/components/hero";
import { InShort } from "@/components/in-short";
import { Features } from "@/components/features";
import { Summary } from "@/components/summary";
import { Showcase } from "@/components/showcase";
import { SocialProof } from "@/components/social-proof";
import { Pricing } from "@/components/pricing";
import { Faq } from "@/components/faq";
import { Footer } from "@/components/footer";
import type { Metadata } from "next";
import { dictionaries, type Lang } from "@/dictionaries";
import { homeJsonLd } from "@/lib/home-jsonld";
import { HOME_PAGE, smartBannerContent } from "@/lib/store-links";

// Only /he and /en exist (params come from the [lang] layout); anything else is a 404, never a render with an unknown lang.
export const dynamicParams = false;

// Per-page iOS Smart App Banner (the layout sets the generic one): app-argument = this page, ct = <lang>-home-banner.
export function generateMetadata({ params }: { params: { lang: Lang } }): Metadata {
  return {
    // generateMetadata's `alternates` replaces the layout's (Next does not deep-merge per-key),
    // so canonical/languages must be repeated here alongside the new markdown type.
    alternates: {
      canonical: `/${params.lang}`,
      languages: { en: "/en", he: "/he", "x-default": "/en" },
      types: { "text/markdown": `https://kidsit.ai/${params.lang}.md` },
    },
    other: {
      "apple-itunes-app": smartBannerContent(
        { medium: "home", lang: params.lang, page: HOME_PAGE, placement: "banner" },
        `https://kidsit.ai/${params.lang}`,
      ),
    },
  };
}

export default function Home({ params }: { params: { lang: Lang } }) {
  const t = dictionaries[params.lang];
  const ld = homeJsonLd(params.lang, t.faq.items);
  return (
    <MotionRoot>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Navbar t={t.nav} />
      <main>
        <Hero t={t.hero} lang={params.lang} />
        <InShort heading={t.inShort.heading} body={t.inShort.body} lang={params.lang} className="mx-auto max-w-6xl px-5 pb-8 sm:px-6 sm:pb-4" />
        <Features t={t.features} />
        <Summary t={t.summary} lang={params.lang} />
        <Showcase t={t.showcase} lang={params.lang} />
        <SocialProof t={t.social} />
        <Pricing t={t.pricing} lang={params.lang} />
        <Faq t={t.faq} />
      </main>
      <Footer t={t.footer} base={`/${params.lang}`} lang={params.lang} />
    </MotionRoot>
  );
}
