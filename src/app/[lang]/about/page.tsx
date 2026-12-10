import type { Metadata } from "next";
import { LegalPage } from "@/components/legal";
import { ogFor } from "@/lib/seo";
import type { Lang } from "@/dictionaries";
import { DESCRIPTION, DOCS, ABOUT_IN_SHORT } from "@/content/static-pages/about";

// Only /he and /en exist (params come from the [lang] layout); anything else is a 404.
export const dynamicParams = false;

export function generateMetadata({ params }: { params: { lang: Lang } }): Metadata {
  const he = params.lang === "he";
  const title = he ? "אודות | Kidsit AI" : "About | Kidsit AI";
  const description = DESCRIPTION[params.lang];
  return {
    title,
    description,
    ...ogFor(params.lang, title, description, "/about"),
    alternates: {
      canonical: `/${params.lang}/about`,
      languages: { en: "/en/about", he: "/he/about", "x-default": "/en/about" },
      types: { "text/markdown": `https://kidsit.ai/${params.lang}/about.md` },
    },
  };
}

export default function AboutPage({ params }: { params: { lang: Lang } }) {
  const lang = params.lang;
  return (
    <LegalPage
      lang={lang}
      path="/about"
      doc={{ ...DOCS[lang](`/${lang}`), inShort: ABOUT_IN_SHORT[lang] }}
    />
  );
}
