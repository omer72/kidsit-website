import Image from "next/image";
import Link from "next/link";
import type { Lang } from "@/dictionaries";
import { formatPostDate } from "@/lib/blog";
import { relatedPosts } from "@/lib/blog-related";

const COPY = {
  he: { heading: "מאמרים קשורים", ages: "גילאי", read: (m: number) => `${m} דק' קריאה` },
  en: { heading: "Related articles", ages: "Ages", read: (m: number) => `${m} min read` },
} as const;

/**
 * Related-articles block at the end of a blog post. Deliberately not `.blog-prose`: the browser read-aloud
 * fallback reads every .blog-prose block, and this list must stay out of the narration.
 */
export function RelatedArticles({ lang, slug }: { lang: Lang; slug: string }) {
  const posts = relatedPosts(lang, slug);
  if (posts.length === 0) return null;
  const t = COPY[lang];
  return (
    <nav aria-labelledby="related-articles-heading" className="mt-12 border-t-2 border-ink pt-8 text-start">
      <h2 id="related-articles-heading" className="font-display text-2xl font-semibold">
        {t.heading}
      </h2>
      <ul className="mt-6 grid gap-6 sm:grid-cols-3">
        {posts.map((p) => (
          <li key={p.slug} className="min-w-0">
            {/* The title link is the one tab stop; the cover repeats it for pointer users. */}
            <Link href={p.path} tabIndex={-1} aria-hidden="true" className="block">
              <Image
                src={`/og/${lang}/${p.slug}.png`}
                alt=""
                width={1200}
                height={630}
                sizes="(max-width: 640px) 100vw, 240px"
                className="h-auto w-full"
              />
            </Link>
            <p className="mt-3 flex flex-wrap items-center gap-x-2 text-sm font-bold text-ink-muted">
              <time dateTime={p.date}>{formatPostDate(p.date, lang)}</time>
              <span aria-hidden="true">·</span>
              <span>{t.read(p.readingMinutes)}</span>
              {p.ageRange ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    {t.ages} {p.ageRange}
                  </span>
                </>
              ) : null}
            </p>
            <h3 className="mt-1 min-w-0 text-balance break-words">
              <Link href={p.path} className="block font-display text-xl font-semibold hover:text-grape hover:underline active:text-grape">
                {p.title}
              </Link>
            </h3>
          </li>
        ))}
      </ul>
    </nav>
  );
}
