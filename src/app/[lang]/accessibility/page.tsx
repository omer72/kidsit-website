import type { Metadata } from "next";
import { ogFor } from "@/lib/seo";
import { LegalPage } from "@/components/legal";
import type { Lang } from "@/dictionaries";
import { DESCRIPTION, DOCS } from "@/content/static-pages/accessibility";

// Only /he and /en exist (params come from the [lang] layout); anything else is a 404, never a render with an unknown lang.
export const dynamicParams = false;

// Accessibility statement. The widget features listed here were checked against the self-hosted
// NagishLi 3.0 beta in /public/nagishli (options rendered by the live widget); items the widget marks
// as unavailable (audio reading, voice commands, hiding the widget) are deliberately not listed.
export function generateMetadata({ params }: { params: { lang: Lang } }): Metadata {
  const he = params.lang === "he";
  const title = he ? "הצהרת נגישות | Kidsit AI" : "Accessibility Statement | Kidsit AI";
  const description = DESCRIPTION[params.lang];
  return {
    title,
    description,
    ...ogFor(params.lang, title, description, "/accessibility"),
    alternates: {
      canonical: `/${params.lang}/accessibility`,
      languages: { en: "/en/accessibility", he: "/he/accessibility", "x-default": "/en/accessibility" },
      types: { "text/markdown": `https://kidsit.ai/${params.lang}/accessibility.md` },
    },
  };
}

export default function Accessibility({ params }: { params: { lang: Lang } }) {
  return <LegalPage lang={params.lang} path="/accessibility" doc={DOCS[params.lang]} />;
}
