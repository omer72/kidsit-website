import type { Metadata } from "next";
import { ogFor } from "@/lib/seo";
import { LegalPage } from "@/components/legal";
import type { Lang } from "@/dictionaries";
import { DESCRIPTION, DOCS } from "@/content/static-pages/privacy";

// Only /he and /en exist (params come from the [lang] layout); anything else is a 404, never a render with an unknown lang.
export const dynamicParams = false;

export function generateMetadata({ params }: { params: { lang: Lang } }): Metadata {
  const he = params.lang === "he";
  const title = he ? "מדיניות פרטיות | Kidsit AI" : "Privacy Policy | Kidsit AI";
  const description = DESCRIPTION[params.lang];
  return {
    title,
    description,
    ...ogFor(params.lang, title, description, "/privacy"),
    alternates: {
      canonical: `/${params.lang}/privacy`,
      languages: { en: "/en/privacy", he: "/he/privacy", "x-default": "/en/privacy" },
      types: { "text/markdown": `https://kidsit.ai/${params.lang}/privacy.md` },
    },
  };
}

export default function Privacy({ params }: { params: { lang: Lang } }) {
  return <LegalPage lang={params.lang} path="/privacy" doc={DOCS[params.lang]} />;
}
