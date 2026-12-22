import Link from "next/link";
import { mail, type LegalDoc } from "@/components/legal";
import type { Lang } from "@/dictionaries";

// Content of /{he,en}/about, shared by the HTML page and its markdown twin (about.md) so the two can't drift.

export const DESCRIPTION: Record<Lang, string> = {
  he: "מי אנחנו, מה Kidsit AI עושה ומה היא לא עושה, ואיך אנחנו כותבים את המאמרים בבלוג.",
  en: "Who we are, what Kidsit AI does and does not do, and how we write the articles on the blog.",
};

const link = "text-grape underline underline-offset-2";

// About-only recap: same heading as the home card, but the body omits the intro's
// opening sentence and the "site / blog / Kidsit team" line so the two don't repeat.
export const ABOUT_IN_SHORT: Record<Lang, { heading: string; body: string }> = {
  en: {
    heading: "Kidsit AI in short",
    body: "Hold the mic, tell the app what just happened, and get a short plan with words you can say right now. It works on iPhone and Android. Free for one child, with no time limit and no account needed (unlimited guidance and history). Premium adds unlimited children and daily/weekly summaries. This site is in English and Hebrew. Kidsit AI is not therapy, not medical or psychological advice, and not a substitute for a human parent coach or a licensed professional.",
  },
  he: {
    heading: "Kidsit AI בקצרה",
    body: "מחזיקים את המיקרופון, מספרים לאפליקציה מה קרה הרגע, ומקבלים תוכנית קצרה עם משפטים שאפשר להגיד כבר עכשיו. היא פועלת באייפון ובאנדרואיד. חינם לילד אחד, ללא הגבלת זמן (כולל מענה והיסטוריה), בלי הרשמה. פרימיום מוסיף ילדים ללא הגבלה וסיכום יומי/שבועי. האתר בעברית ובאנגלית. Kidsit AI אינה תחליף לייעוץ מקצועי, רפואי או פסיכולוגי, והיא לא טיפול ולא ליווי הורים אישי.",
  },
};

// Only facts that are already stated elsewhere on the site (home page, FAQ, footer, blog bylines). No names, no credentials.
export const DOCS: Record<Lang, (path: string) => LegalDoc> = {
  en: (base) => ({
    title: "About Kidsit AI",
    updated: "November 2026",
    intro:
      "Kidsit AI is an app that gives parents calm, practical guidance for the hard moments of the day. This site is its home, and it also holds a blog with short guides for those moments. The site and its articles are written by the Kidsit team.",
    sections: [
      {
        id: "what",
        h: "What Kidsit AI does",
        p: "Hold the mic, tell the app what just happened, and get a short plan with words you can say right now. It is built by a parent, for parents, and it works on iPhone and Android. Free for one child, with no time limit and no account needed (unlimited guidance and history). Premium adds unlimited children and daily/weekly summaries.",
      },
      {
        id: "not",
        h: "What it is not",
        p: "Kidsit AI is not a substitute for professional, medical, or psychological advice, and it is not therapy or personal parent coaching. If you are worried about your child's safety, development, or health, or you are struggling yourself, talk to your pediatrician or a licensed professional.",
      },
      {
        id: "articles",
        h: "Who writes the articles",
        p: (
          <>
            The articles on the blog are written by the Kidsit team, and each one says so under its title, with the date it was last updated and the sources it relies on at the end. We explain how we choose and check those sources in our{" "}
            <Link className={link} href={`${base}/editorial-policy`}>
              editorial policy
            </Link>
            .
          </>
        ),
      },
      {
        id: "contact",
        h: "Contact",
        p: <>Questions, corrections, or feedback: write to {mail}. You can also find our support page <Link className={link} href={`${base}/support`}>here</Link>.</>,
      },
    ],
  }),
  he: (base) => ({
    title: "אודות Kidsit AI",
    updated: "נובמבר 2026",
    intro:
      "Kidsit AI היא אפליקציה שנותנת להורים הדרכה רגועה ומעשית לרגעים הקשים של היום. האתר הזה הוא הבית שלה, ויש בו גם בלוג עם מדריכים קצרים לאותם רגעים. את האתר והמאמרים כותב צוות Kidsit.",
    sections: [
      {
        id: "what",
        h: "מה Kidsit AI עושה",
        p: "מחזיקים את המיקרופון, מספרים לאפליקציה מה קרה הרגע, ומקבלים תוכנית קצרה עם משפטים שאפשר להגיד כבר עכשיו. היא נבנתה על ידי הורה, בשביל הורים, ופועלת באייפון ובאנדרואיד. חינם לילד אחד, ללא הגבלת זמן (כולל מענה והיסטוריה), בלי הרשמה. פרימיום מוסיף ילדים ללא הגבלה וסיכום יומי/שבועי.",
      },
      {
        id: "not",
        h: "מה היא לא",
        p: "Kidsit AI אינה תחליף לייעוץ מקצועי, רפואי או פסיכולוגי, והיא לא טיפול ולא ליווי הורים אישי. אם אתם מודאגים לגבי הביטחון, ההתפתחות או הבריאות של הילד, או אם קשה לכם בעצמכם, פנו לרופא הילדים או לאיש מקצוע מוסמך.",
      },
      {
        id: "articles",
        h: "מי כותב את המאמרים",
        p: (
          <>
            את מאמרי הבלוג כותב צוות Kidsit. כל מאמר מציין זאת מתחת לכותרת, יחד עם תאריך העדכון האחרון, ובסופו מופיעים המקורות שעליהם הוא נשען. איך אנחנו בוחרים ובודקים את המקורות מוסבר ב
            <Link className={link} href={`${base}/editorial-policy`}>
              מדיניות העריכה
            </Link>
            .
          </>
        ),
      },
      {
        id: "contact",
        h: "יצירת קשר",
        p: <>שאלות, תיקונים או משוב: כתבו לנו ל-{mail}. אפשר גם להיכנס ל<Link className={link} href={`${base}/support`}>עמוד התמיכה</Link>.</>,
      },
    ],
  }),
};
