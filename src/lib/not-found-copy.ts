export type Lang = "en" | "he";

// Single source of truth for the 404 page's copy: app/[lang]/not-found.tsx renders it as HTML,
// notFoundMd() below renders the same copy as markdown for the middleware's content negotiation
// (Accept: text/markdown on an unknown bare path), so the two can't drift apart.
export const NOT_FOUND_TEXT: Record<Lang, { title: string; body: string; home: string }> = {
  en: { title: "Page not found", body: "We couldn't find this page. It may have moved or never existed.", home: "Back to the home page" },
  he: { title: "העמוד לא נמצא", body: "לא מצאנו את העמוד הזה. ייתכן שהוא הועבר או שאינו קיים.", home: "חזרה לעמוד הבית" },
};

export function notFoundMd(lang: Lang): string {
  const t = NOT_FOUND_TEXT[lang];
  return `---\ntitle: ${t.title}\nstatus: 404\n---\n\n# ${t.title}\n\n${t.body}\n\n[${t.home}](https://kidsit.ai/${lang})\n`;
}
