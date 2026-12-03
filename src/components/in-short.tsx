import type { Lang } from "@/dictionaries";

/** A short visible recap under the page H1. The label is an h2, never a second h1. */
export function InShort({
  heading,
  body,
  lang,
  className = "",
}: {
  heading: string;
  body: string;
  lang: Lang;
  className?: string;
}) {
  const id = lang === "he" ? "kidsit-bakatsar" : "kidsit-in-short";
  return (
    <section aria-labelledby={id} className={className}>
      <div className="min-w-0 max-w-3xl rounded-3xl border-2 border-ink bg-white px-5 py-4 shadow-sticker sm:px-6">
        <h2 id={id} className="min-w-0 text-balance break-words font-display text-xl font-semibold sm:text-2xl">
          {heading}
        </h2>
        <p className="mt-2 min-w-0 break-words text-ink/85">{body}</p>
      </div>
    </section>
  );
}
