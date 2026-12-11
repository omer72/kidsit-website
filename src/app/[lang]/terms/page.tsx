import type { Metadata } from "next";
import { ogFor } from "@/lib/seo";
import { LegalPage } from "@/components/legal";
import type { Lang } from "@/dictionaries";
import { DESCRIPTION, DOCS } from "@/content/static-pages/terms";

// Only /he and /en exist (params come from the [lang] layout); anything else is a 404, never a render with an unknown lang.
export const dynamicParams = false;

export function generateMetadata({ params }: { params: { lang: Lang } }): Metadata {
  const he = params.lang === "he";
  const title = he ? "תנאי שימוש | Kidsit AI" : "Terms of Service | Kidsit AI";
  const description = DESCRIPTION[params.lang];
  return {
    title,
    description,
    ...ogFor(params.lang, title, description, "/terms"),
    alternates: {
      canonical: `/${params.lang}/terms`,
      languages: { en: "/en/terms", he: "/he/terms", "x-default": "/en/terms" },
      types: { "text/markdown": `https://kidsit.ai/${params.lang}/terms.md` },
    },
  };
}

export default function Terms({ params }: { params: { lang: Lang } }) {
  return <LegalPage lang={params.lang} path="/terms" doc={DOCS[params.lang]} />;
}
