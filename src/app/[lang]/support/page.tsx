import type { Metadata } from "next";
import { ogFor } from "@/lib/seo";
import { LegalPage } from "@/components/legal";
import type { Lang } from "@/dictionaries";
import { DESCRIPTION, DOCS } from "@/content/static-pages/support";

// Only /he and /en exist (params come from the [lang] layout); anything else is a 404, never a render with an unknown lang.
export const dynamicParams = false;

// Used as the App Store / Google Play "Support URL". Contact is by email only (mailto); there is no form.
export function generateMetadata({ params }: { params: { lang: Lang } }): Metadata {
  const he = params.lang === "he";
  const title = he ? "תמיכה ויצירת קשר | Kidsit AI" : "Support & Contact | Kidsit AI";
  const description = DESCRIPTION[params.lang];
  return {
    title,
    description,
    ...ogFor(params.lang, title, description, "/support"),
    alternates: {
      canonical: `/${params.lang}/support`,
      languages: { en: "/en/support", he: "/he/support", "x-default": "/en/support" },
      types: { "text/markdown": `https://kidsit.ai/${params.lang}/support.md` },
    },
  };
}

export default function Support({ params }: { params: { lang: Lang } }) {
  return <LegalPage lang={params.lang} path="/support" doc={DOCS[params.lang]} />;
}
