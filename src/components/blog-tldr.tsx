import React from "react";
import type { Lang } from "@/dictionaries";

const LABEL = { he: "העיקר בקצרה", en: "Key points" } as const;

/**
 * Summary box at the top of a blog post, from frontmatter `tldr`.
 * The label is a paragraph, not a heading, so the page keeps its single H1 and heading order.
 * Uses logical spacing only, so it reads the same in RTL and LTR.
 */
export function BlogTldr({ lines, lang }: { lines: string[]; lang: Lang }) {
  if (lines.length === 0) return null;
  return (
    <aside
      data-blog-tldr=""
      aria-labelledby="blog-tldr-label"
      className="mt-6 min-w-0 max-w-full rounded-3xl border-2 border-ink bg-white px-5 py-4 text-start shadow-sticker sm:px-6"
    >
      <p id="blog-tldr-label" className="font-display text-lg font-semibold">
        {LABEL[lang]}
      </p>
      <ul className="mt-2 min-w-0 list-disc space-y-1 ps-5 text-ink/85">
        {lines.map((line) => (
          <li key={line} className="min-w-0 break-words">
            {line}
          </li>
        ))}
      </ul>
    </aside>
  );
}
