import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogAudio } from "@/components/blog-audio";
import { BlogTldr } from "@/components/blog-tldr";
import { ArticleCta, splitAtCta } from "@/components/article-cta";
import { BlogInstallBar } from "@/components/blog-install-bar";
import { BlogComments } from "@/components/blog-comments";
import { RelatedArticles } from "@/components/related-articles";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { ogFor, postShareImage } from "@/lib/seo";
import { allSlugs, blogAlternate, formatPostDate, getPost, postLanguageAlternates } from "@/lib/blog";
import { absoluteAudioUrl, blogAudioFor, isoDuration, listenLabel } from "@/lib/blog-audio";
import { dictionaries, LANGS, type Lang } from "@/dictionaries";
import { smartBannerContent } from "@/lib/store-links";

const COPY = {
  he: {
    back: "חזרה לבלוג",
    byline: "נכתב על ידי צוות Kidsit",
    updated: "עודכן:",
    reviewed: (name: string, credential: string) => `נבדק מקצועית על ידי ${name}, ${credential}`,
    sources: "מקורות",
    newTab: " (נפתח בכרטיסייה חדשה)",
  },
  en: {
    back: "Back to the blog",
    byline: "Kidsit Team",
    updated: "Updated:",
    reviewed: (name: string, credential: string) => `Reviewed by ${name}, ${credential}`,
    sources: "Sources",
    newTab: " (opens in a new tab)",
  },
} as const;

export const dynamicParams = false;
export function generateStaticParams() {
  return LANGS.flatMap((lang) => allSlugs(lang).map((slug) => ({ lang, slug })));
}

export function generateMetadata({ params }: { params: { lang: Lang; slug: string } }): Metadata {
  if (!LANGS.includes(params.lang)) return {};
  const post = getPost(params.slug, params.lang);
  if (!post) return {};
  const image = postShareImage(params.lang, post.slug, post.title);
  return {
    title: post.titleTag,
    description: post.description,
    ...ogFor(params.lang, post.titleTag, post.description, `/blog/${post.slug}`, "article", image),
    alternates: {
      ...postLanguageAlternates(params.lang, post.slug, post.path),
      types: { "text/markdown": `https://kidsit.ai${post.path}.md` },
    },
    // iOS Smart App Banner for this page: app-argument = the page URL, affiliate-data = pt + ct (<lang>-<slug>-banner).
    other: {
      "apple-itunes-app": smartBannerContent(
        { medium: "blog", lang: params.lang, page: post.slug, placement: "banner" },
        `https://kidsit.ai${post.path}`,
      ),
    },
  };
}

export default function BlogPost({ params }: { params: { lang: Lang; slug: string } }) {
  if (!LANGS.includes(params.lang)) notFound();
  const post = getPost(params.slug, params.lang);
  if (!post) notFound();
  const lang = params.lang;
  const d = dictionaries[lang];
  const ui = COPY[lang];
  const shareImage = postShareImage(lang, post.slug, post.title);
  const alternate = blogAlternate(lang, post.slug);
  const audio = blogAudioFor(lang, post.slug);
  const [htmlBefore, htmlAfter] = splitAtCta(post.html);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.dateModified,
    inLanguage: lang,
    author: { "@type": "Organization", name: "Kidsit AI", url: "https://kidsit.ai" },
    ...(post.reviewer
      ? { reviewedBy: { "@type": "Person", name: post.reviewer.name, jobTitle: post.reviewer.credential } }
      : {}),
    publisher: { "@type": "Organization", name: "Kidsit AI", url: "https://kidsit.ai", logo: { "@type": "ImageObject", url: "https://kidsit.ai/icon-512.png" } },
    mainEntityOfPage: { "@type": "WebPage", "@id": `https://kidsit.ai${post.path}` },
    image: shareImage.url,
    ...(audio
      ? {
          audio: {
            "@type": "AudioObject",
            contentUrl: absoluteAudioUrl(audio.src),
            encodingFormat: "audio/mpeg",
            duration: isoDuration(audio.duration),
            inLanguage: lang,
          },
        }
      : {}),
  };
  const faqLd =
    post.faq.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          inLanguage: lang,
          mainEntityOfPage: { "@type": "WebPage", "@id": `https://kidsit.ai${post.path}` },
          mainEntity: post.faq.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: { "@type": "Answer", text: item.a },
          })),
        }
      : null;
  return (
    <>
      <Navbar t={d.nav} base={`/${lang}`} switchTo={alternate?.path} />
      <main className="mx-auto max-w-3xl px-5 py-16 sm:px-6">
        <Link href={`/${lang}/blog`} className="inline-flex min-h-11 items-center font-bold text-grape hover:underline active:text-ink">
          {ui.back}
        </Link>
        <article className="text-start">
          <p className="mt-6 text-sm font-bold text-ink-muted">{ui.byline}</p>
          <p className="mt-1 text-sm font-bold text-ink-muted">
            {ui.updated} <time dateTime={post.dateModified}>{formatPostDate(post.dateModified, lang)}</time>
          </p>
          {post.reviewer ? (
            <p className="mt-1 text-sm font-bold text-ink-muted">{ui.reviewed(post.reviewer.name, post.reviewer.credential)}</p>
          ) : null}
          <h1 className="mt-2 min-w-0 text-balance break-words font-display text-4xl font-semibold">{post.title}</h1>
          <BlogAudio
            lang={lang}
            slug={post.slug}
            title={post.title}
            audio={audio ? { src: audio.src, label: listenLabel(lang, audio.duration) } : null}
          />
          <BlogTldr lines={post.tldr} lang={lang} />
          <div className="blog-prose mt-8 text-ink/85" dangerouslySetInnerHTML={{ __html: htmlBefore }} />
          {/* Posts with a <!-- cta --> marker get the call to action right after their practical advice; the rest get it after the text. */}
          <ArticleCta lang={lang} slug={post.slug} />
          {htmlAfter !== null ? <div className="blog-prose text-ink/85" dangerouslySetInnerHTML={{ __html: htmlAfter }} /> : null}
          {post.sources.length > 0 ? (
            <section className="blog-sources blog-prose mt-12 border-t-2 border-ink pt-8" aria-labelledby="post-sources-heading">
              <h2 id="post-sources-heading">{ui.sources}</h2>
              <ul>
                {post.sources.map((source) => (
                  <li key={source.url}>
                    <a href={source.url} target="_blank" rel="noopener">
                      {source.title}
                      <span className="sr-only">{ui.newTab}</span>
                    </a>
                    {source.publisher ? <span>, {source.publisher}</span> : null}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </article>
        <RelatedArticles lang={lang} slug={post.slug} />
        <BlogComments lang={lang} slug={post.slug} />
      </main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {faqLd ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} /> : null}
      <Footer
        t={d.footer}
        base={`/${lang}`}
        path={`/blog/${post.slug}`}
        lang={lang}
        switchTo={alternate?.path}
      />
      <BlogInstallBar lang={lang} page={post.slug} />
    </>
  );
}
