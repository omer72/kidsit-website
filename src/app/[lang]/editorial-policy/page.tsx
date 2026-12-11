import type { Metadata } from "next";
import { LegalPage } from "@/components/legal";
import { ogFor } from "@/lib/seo";
import type { Lang } from "@/dictionaries";
import { DESCRIPTION, DOCS } from "@/content/static-pages/editorial-policy";

// Only /he and /en exist (params come from the [lang] layout); anything else is a 404.
export const dynamicParams = false;

export function generateMetadata({ params }: { params: { lang: Lang } }): Metadata {
  const he = params.lang === "he";
  const title = he ? "מדיניות עריכה | Kidsit AI" : "Editorial Policy | Kidsit AI";
  const description = DESCRIPTION[params.lang];
  return {
    title,
    description,
    ...ogFor(params.lang, title, description, "/editorial-policy"),
    alternates: {
      canonical: `/${params.lang}/editorial-policy`,
      languages: { en: "/en/editorial-policy", he: "/he/editorial-policy", "x-default": "/en/editorial-policy" },
      types: { "text/markdown": `https://kidsit.ai/${params.lang}/editorial-policy.md` },
    },
  };
}

export default function EditorialPolicyPage({ params }: { params: { lang: Lang } }) {
  return <LegalPage lang={params.lang} path="/editorial-policy" doc={DOCS[params.lang](`/${params.lang}`)} />;
}
