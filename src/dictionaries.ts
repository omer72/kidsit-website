export const LANGS = ["en", "he"] as const;
export type Lang = (typeof LANGS)[number];

// The one support address used everywhere on the site (footer, FAQ, legal pages, /support).
export const SUPPORT_EMAIL = "omer+support@kidsit.ai";
// Accessibility contact (accessibility statement only). Kept separate from support on purpose.
export const ACCESSIBILITY_EMAIL = "omer+privacy@kidsit.ai";

// App Store Connect provider token ("pt") for Kidsit (app id 6769443099), from App Store Connect → App Analytics →
// Campaigns → Generate a campaign link (e.g. https://apps.apple.com/app/apple-store/id6769443099?pt=128661105&ct=blog&mt=8).
// Fixed constant, not an env var. Clickable App Store links are built in src/lib/store-links.ts.
export const APP_STORE_PROVIDER_TOKEN = "128661105";

// Live store listings, clean and canonical. JSON-LD uses these as-is; clickable links get tracking
// parameters from src/lib/store-links.ts (storeHref).
export const APP_STORE_URL = "https://apps.apple.com/us/app/parent-coach-ai-kidsit/id6769443099";
// Israeli storefront, used by clickable App Store links on the Hebrew pages (see appStoreBase in src/lib/store-links.ts).
export const APP_STORE_URL_IL = "https://apps.apple.com/il/app/parent-coach-ai-kidsit/id6769443099";
export const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=ai.kidsit.app";

export type FaqItem = { q: string; a: string; link?: { label: string; href: string } };

/** A home-page parent quote. hideSource: byline is only the name (no App Store source or “translated” note). */
export type SocialQuote = {
  quote: string;
  name: string;
  role: string;
  initials: string;
  hideSource?: boolean;
};

const en = {
  dir: "ltr" as "ltr" | "rtl",
  stores: {
    appleAlt: "Download on the App Store",
    playAlt: "Get it on Google Play",
  },
  meta: {
    title: "Kidsit AI | Calm guidance for hard parenting moments",
    description:
      "Kidsit AI is an AI app for hard parenting moments. Say what happened, get a short plan with words to say in about 10 seconds. Free for one child.",
  },
  nav: {
    links: [
      { label: "Features", href: "#features" },
      { label: "See it work", href: "#demo" },
      { label: "Pricing", href: "#pricing" },
      { label: "FAQ", href: "#faq" },
      { label: "Blog", href: "/en/blog" },
    ],
    cta: "Try it free",
    switchLabel: "עברית",
    switchHref: "/he",
    switchLang: "he",
    label: "Main",
    openMenu: "Open menu",
    closeMenu: "Close menu",
  },
  inShort: {
    heading: "Kidsit AI in short",
    body: "Kidsit AI is an app that gives parents calm, practical guidance for the hard moments of the day. Hold the mic, tell the app what just happened, and get a short plan with words you can say right now. It works on iPhone and Android. Free for one child, with no time limit (unlimited guidance and history). Premium adds unlimited children and daily/weekly summaries. No account needed. This site is in English and Hebrew. Kidsit AI is not therapy, not medical or psychological advice, and not a substitute for a human parent coach or a licensed professional.",
  },
  hero: {
    h1a: "Calm help for the",
    h1Scribbled: "hard",
    h1b: "parenting moments.",
    sub: "Hold the mic, say what happened. Get a calm plan in about 10 seconds.",
    ctaApple: "App Store",
    ctaPlay: "Google Play",
    ctaSecondary: "Watch it work",
    chipWhisper: "whisper what happened",
    chipTime: "~10 sec to a plan",
    // Hebrew only: the free offer under the hero sub line. English leaves it unset.
    freeOffer: "Free for one child, with no time limit (unlimited guidance and history). Premium adds unlimited children and daily/weekly summaries." as string | undefined,
    screenshotAlt:
      "Kidsit AI home screen: ‘What happened with Tom?’ with a press-and-hold microphone button mid-recording",
  },
  features: {
    heading: "Built for the hardest 10 minutes of your day",
    sub: "The kid is on the floor, it’s 6 PM, and you can’t exactly google it mid-meltdown.",
    cards: [
      {
        title: "Instant help, in the moment",
        desc: "Get practical, personalized guidance the moment a challenge arises with your child. Whisper it or type it, even when your hands are full.",
      },
      {
        title: "Tailored to your child",
        desc: "Kidsit gets to know your child and adapts its advice. When you mark something “didn’t help,” the next answer tries a different angle.",
      },
      {
        title: "Remembers every moment",
        desc: "Past moments for each child feed into the next answer, so guidance fits your child better over time.",
      },
    ],
  },
  showcase: {
    heading: "See a real answer",
    sub: "A 30-second walkthrough: one whispered moment, and what comes back.",
    videoLabel: "30-second demo: a parent describes a hard moment and gets a calm plan",
    alts: [
      "Kidsit AI response screen with structured guidance: what happened, why, and what to try",
      "Kidsit AI history screen showing logged moments for a child",
    ],
    captions: [
      "A kinder second look: not a lecture, not a label",
      "Every moment is remembered next time",
    ],
  },
  summary: {
    badge: "Premium",
    heading: "A daily or weekly summary, on the device",
    lead: "The summary is built on the device for the open child from moments already stored there, covering either the current week or today, and it does not call a model.",
    detail:
      "It counts each situation by whether it helped, did not help, or has no rating, and adds up to three fixed sentences about what stands out.",
    points: [
      {
        title: "Weekly or daily",
        text: "Settings turns it on and chooses weekly or daily.",
      },
      {
        title: "A local reminder",
        text: "On the phone a local reminder can also be set, and its text is a fixed line with no child's name.",
      },
    ],
    tabsLabel: "Summary screens",
    shots: [
      {
        id: "weekly",
        label: "Weekly",
        caption: "The current week, counted on the device",
        alt: "Kidsit weekly summary for the open child: each situation counted by whether it helped, did not help, or has no rating. Built on the device, with no model call.",
      },
      {
        id: "daily",
        label: "Daily",
        caption: "Today, plus up to three fixed sentences",
        alt: "Kidsit daily summary for the open child: today's situations counted by whether they helped, did not help, or have no rating, plus a fixed sentence about what stands out.",
      },
      {
        id: "settings",
        label: "Settings",
        caption: "Turn it on, then choose weekly or daily",
        alt: "Kidsit settings screen with the summary switched on, and a choice between weekly and daily.",
      },
    ],
    schemaFeature: "On-device daily or weekly summary for the open child, with no model call",
  },
  social: {
    heading: "Loved by parents",
    sourceLabel: "App Store review",
    translatedNote: "",
    quotes: [
      {
        quote:
          "It didn’t just tell me what to do in the moment, it also helped me understand the bigger picture behind the behavior. Highly recommend to any parent looking for support and effective strategies.",
        name: "OzzyL10",
        role: "Helpful and Thoughtful Parenting Support",
        initials: "O",
      },
      {
        quote:
          "KidSit has become a valuable tool in my parenting journey. The advice is practical, thoughtful, and available exactly when I need it. I love how easy it is to describe a situation and get clear, actionable guidance.",
        name: "Busy single mom1",
        role: "A must have for every parent!",
        initials: "B",
      },
      {
        quote: "Easy to use interface and super useful.",
        name: "jasonetr",
        role: "Brilliant.",
        initials: "J",
      },
    ] as SocialQuote[],
  },
  pricing: {
    heading: "Free for one child, with no time limit.",
    sub: "Unlimited guidance and history for one child, no account needed. Premium adds unlimited children and daily/weekly summaries. Cancel anytime from your App Store or Google Play subscriptions.",
    toggleLabel: "Billing period",
    yearlyNote: "That’s $5.00/month, billed yearly.",
    monthlyNote: "Billed monthly.",
    monthly: "Monthly",
    yearly: "Yearly · save 50%",
    perMonth: "/month",
    perYear: "/year",
    storeApple: "App Store",
    storePlay: "Google Play",
    free: {
      name: "Free",
      desc: "For one child, for as long as you like.",
      price: "Free",
      cadence: "one child, no time limit",
      features: ["One child profile", "Unlimited guidance, by voice or typed", "Full history for that child"],
    },
    premium: {
      name: "Premium",
      desc: "Everything, for the whole crew.",
      badge: "Best value",
      features: [
        "Unlimited children",
        "Daily & weekly summary",
        "Cancel anytime",
      ],
    },
  },
  faq: {
    heading: "The questions every parent asks",
    items: [
      {
        q: "Is this therapy or medical advice?",
        a: "No. Kidsit AI is an AI parent-guidance tool for everyday moments: tantrums, bedtime standoffs, sibling battles. It is not therapy, not medical or psychological advice, and not a replacement for a human parent coach or a licensed professional. It does not diagnose or treat, and if something touches your child's safety, development, or mental health, the app refers you to a pediatrician or a licensed professional.",
      },
      {
        q: "Where does the advice come from?",
        a: "The guidance is grounded in decades of established child-development research and respected parenting practice: empathy first, advice last. The tone is a calm friend with a developmental-psych background, not a clinical report and not a lecture.",
      },
      {
        q: "What happens to what I whisper?",
        a: "Your voice is transcribed transiently and not retained by us. Moments and child profiles live on your device. No ads, no selling data, and nothing you say is used to train models.",
        link: { label: "Read how voice is handled", href: "/en/privacy#voice" },
      },
      {
        q: "What is the daily or weekly summary?",
        a: "It is part of Premium. Settings turns it on and chooses weekly or daily. The summary is built on the device for the open child from moments already stored there, covering either the current week or today, and it does not call a model. It counts each situation by whether it helped, did not help, or has no rating, and adds up to three fixed sentences about what stands out. On the phone a local reminder can also be set, and its text is a fixed line with no child's name.",
      },
      {
        q: "What can I do for free?",
        a: "Kidsit AI is free for one child, with no time limit and no account needed: unlimited guidance answers and that child's history. Premium adds unlimited children and daily/weekly summaries. If you have a subscription, cancel anytime through your App Store or Google Play subscriptions. On iPhone: Settings → [your name] → Subscriptions. On Android: Google Play → Profile → Payments & subscriptions → Subscriptions.",
      },
      {
        q: "Is it on Android?",
        a: `Yes. Kidsit AI is available for both iPhone and Android, grab it from the App Store or Google Play. Same app, same coach, either phone. Questions? Write to ${SUPPORT_EMAIL}.`,
      },
    ] as FaqItem[],
  },
  footer: {
    label: "Footer",
    switchLabel: "עברית",
    switchHref: "/he",
    switchLang: "he",
    tagline: "Calm guidance for hard moments. Built by a parent, for parents.",
    links: [
      { label: "Features", href: "#features" },
      { label: "Pricing", href: "#pricing" },
      { label: "See it work", href: "#demo" },
      { label: "FAQ", href: "#faq" },
      { label: "Blog", href: "/en/blog" },
      { label: "Privacy", href: "/en/privacy" },
      { label: "About", href: "/en/about" },
      { label: "Editorial policy", href: "/en/editorial-policy" },
      { label: "Terms", href: "/en/terms" },
      { label: "Support", href: "/en/support" },
      { label: "Accessibility", href: "/en/accessibility" },
      { label: "Contact us", href: `mailto:${SUPPORT_EMAIL}` },
    ],
    disclaimer:
      "© 2026 Kidsit.ai. This app is not a substitute for professional, medical, or psychological advice. It is designed to provide parents with smart, sensitive, and practical guidance for dealing with everyday situations in real-time.",
  },
  legal: {
    back: "Back to ",
    home: "/en",
  },
};

export type Dict = typeof en;

const he: Dict = {
  dir: "rtl",
  stores: {
    appleAlt: "להורדה ב-App Store",
    playAlt: "כעת ב-Google Play",
  },
  meta: {
    title: "Kidsit AI | אפליקציית הדרכת הורים לרגעים הקשים, בקול",
    description:
      "Kidsit AI היא אפליקציית AI לרגעים הקשים עם הילד: מספרים בקול מה קרה ומקבלים תוכנית קצרה עם משפטים מדויקים. חינם לילד אחד. לא תחליף לאיש מקצוע.",
  },
  nav: {
    links: [
      { label: "תכונות", href: "#features" },
      { label: "איך זה עובד", href: "#demo" },
      { label: "מחירים", href: "#pricing" },
      { label: "שאלות נפוצות", href: "#faq" },
      { label: "בלוג", href: "/he/blog" },
    ],
    cta: "נסו חינם",
    switchLabel: "English",
    switchHref: "/en",
    switchLang: "en",
    label: "ראשי",
    openMenu: "פתיחת תפריט",
    closeMenu: "סגירת תפריט",
  },
  inShort: {
    heading: "Kidsit AI בקצרה",
    body: "Kidsit AI היא אפליקציה שנותנת להורים הדרכה רגועה ומעשית לרגעים הקשים של היום. מחזיקים את המיקרופון, מספרים לאפליקציה מה קרה הרגע, ומקבלים תוכנית קצרה עם משפטים שאפשר להגיד כבר עכשיו. היא פועלת באייפון ובאנדרואיד. חינם לילד אחד, ללא הגבלת זמן (כולל מענה והיסטוריה). פרימיום מוסיף ילדים ללא הגבלה וסיכום יומי/שבועי. בלי הרשמה. האתר בעברית ובאנגלית. Kidsit AI אינה תחליף לייעוץ מקצועי, רפואי או פסיכולוגי, והיא לא טיפול ולא ליווי הורים אישי.",
  },
  hero: {
    h1a: "עזרה רגועה לרגעים",
    h1Scribbled: "הקשים",
    h1b: "בהורות.",
    sub: "לוחצים על המיקרופון ומספרים מה קרה. תוך כ-10 שניות מקבלים תוכנית רגועה.",
    ctaApple: "App Store",
    ctaPlay: "Google Play",
    ctaSecondary: "צפו איך זה עובד",
    freeOffer: "חינם לילד אחד, ללא הגבלת זמן (כולל מענה והיסטוריה). פרימיום מוסיף ילדים ללא הגבלה וסיכום יומי/שבועי.",
    chipWhisper: "מספרים מה קרה",
    chipTime: "כ-10 שניות לתוכנית",
    screenshotAlt:
      "מסך הבית של Kidsit AI: \"מה קרה עם נועה?\" (בת שנתיים) עם כפתור מיקרופון להקלטה בלחיצה ממושכת",
  },
  features: {
    heading: "נבנה בשביל 10 הדקות הקשות של היום",
    sub: "הילד על הרצפה, השעה 18:00, ואי אפשר בדיוק לגגל את זה באמצע התקף זעם.",
    cards: [
      {
        title: "עזרה מיידית בכל סיטואציה",
        desc: "הדרכה מעשית ומותאמת אישית ברגע שמתעורר אתגר עם הילד. בקול או בהקלדה, גם כשהידיים מלאות.",
      },
      {
        title: "מותאם לילד שלכם",
        desc: "Kidsit מכירה את הילד שלכם ומתאימה את העצות בהתאם. סימנתם ש\"לא עזר\"? התשובה הבאה תנסה כיוון אחר.",
      },
      {
        title: "זוכרת כל רגע",
        desc: "רגעים קודמים של כל ילד משפיעים על התשובה הבאה, כך שהעצות מתאימות לו יותר עם הזמן.",
      },
    ],
  },
  showcase: {
    heading: "ככה נראית תשובה אמיתית",
    sub: "הדגמה של חצי דקה: רגע אחד שסיפרתם, ומה שחוזר.",
    videoLabel: "הדגמה של 30 שניות: הורה מספר על רגע קשה ומקבל תוכנית רגועה",
    alts: [
      "מסך התשובה של Kidsit AI עם הדרכה מסודרת: מה קרה, למה, ומה לנסות",
      "מסך ההיסטוריה של Kidsit AI עם רגעים שנרשמו עבור ילד",
    ],
    captions: [
      "מבט שני, רך יותר: לא הרצאה ולא תווית",
      "כל רגע נזכר בפעם הבאה",
    ],
  },
  summary: {
    badge: "פרימיום",
    heading: "סיכום יומי או שבועי, במכשיר",
    lead: "הסיכום נבנה במכשיר עבור הילד הפתוח, מהרגעים שכבר שמורים שם, לשבוע הנוכחי או להיום, בלי קריאה למודל.",
    detail: "הוא סופר כל סוג מצב לפי עזר, לא עזר או בלי דירוג, ומוסיף עד שלושה משפטים קבועים על מה שבולט.",
    points: [
      {
        title: "שבועי או יומי",
        text: "בהגדרות מפעילים אותו ובוחרים שבועי או יומי.",
      },
      {
        title: "תזכורת מקומית",
        text: "באפליקציה אפשר גם לקבוע תזכורת מקומית עם משפט קבוע, בלי שם הילד.",
      },
    ],
    tabsLabel: "מסכי הסיכום",
    shots: [
      {
        id: "weekly",
        label: "שבועי",
        caption: "השבוע הנוכחי, בספירה על המכשיר",
        alt: "מסך הסיכום השבועי של Kidsit עבור הילד הפתוח: כל סוג מצב נספר לפי עזר, לא עזר או בלי דירוג, והסיכום נבנה במכשיר בלי קריאה למודל.",
      },
      {
        id: "daily",
        label: "יומי",
        caption: "היום, ועד שלושה משפטים קבועים",
        alt: "מסך הסיכום היומי של Kidsit עבור הילד הפתוח: ספירה של המצבים מהיום לפי עזר, לא עזר או בלי דירוג, ומשפט קבוע על מה שבולט.",
      },
      {
        id: "settings",
        label: "הגדרות",
        caption: "מפעילים ובוחרים שבועי או יומי",
        alt: "מסך ההגדרות של Kidsit: הסיכום מופעל, ואפשר לבחור בין שבועי ליומי.",
      },
    ],
    schemaFeature: "סיכום יומי או שבועי במכשיר עבור הילד הפתוח, בלי קריאה למודל",
  },
  social: {
    heading: "הורים ממליצים",
    sourceLabel: "ביקורת ב-App Store",
    translatedNote: "תורגם מאנגלית",
    quotes: [
      {
        // WhatsApp message from a parent; child's first name replaced with «הבת שלי» / «היא».
        quote:
          "היום השתמשתי באפליקציה עם הבת שלי, והיא עזרה לי.\n\nהיה לי משבר מגפיים.\n\nתקשיב, זה ממש עוזר!!!\n\nהבת שלי שאלה אותי עם מי אני מדברת וכעסה, ואז אחרי שפעלתי לפי השלבים הכל הסתדר והיא הלכה לבית הספר. האמפתיה ממש ממש עבדה, זה שהבנתי אותה, כי לפני כן כל מה שאמרתי רק החמיר.\n\nפעם שנייה שאני מתייעצת עם האפליקציה והיא עוזרת לי.",
        name: "אמא, משתמשת באפליקציה",
        role: "",
        initials: "א",
        hideSource: true,
      },
      {
        quote:
          "האפליקציה לא רק אמרה לי מה לעשות ברגע עצמו, היא עזרה לי להבין את התמונה הגדולה שמאחורי ההתנהגות. ממליץ בחום לכל הורה שמחפש תמיכה ואסטרטגיות שעובדות.",
        name: "OzzyL10",
        role: "תמיכה הורית מועילה ומתחשבת",
        initials: "O",
      },
      {
        quote:
          "KidSit הפכה לכלי חשוב במסע ההורות שלי. העצות מעשיות, מחושבות וזמינות בדיוק כשאני צריכה אותן. אני אוהבת כמה קל לתאר סיטואציה ולקבל הדרכה ברורה שאפשר ליישם.",
        name: "Busy single mom1",
        role: "חובה לכל הורה!",
        initials: "B",
      },
      {
        quote: "ממשק קל לשימוש ושימושי בטירוף.",
        name: "jasonetr",
        role: "מבריק.",
        initials: "J",
      },
    ],
  },
  pricing: {
    heading: "חינם לילד אחד, ללא הגבלת זמן.",
    sub: "מענה והיסטוריה ללא הגבלה לילד אחד, בלי הרשמה. פרימיום מוסיף ילדים ללא הגבלה וסיכום יומי/שבועי. אפשר לבטל בכל רגע דרך המנויים ב-App Store או ב-Google Play.",
    toggleLabel: "תקופת חיוב",
    yearlyNote: "חיוב שנתי.",
    monthlyNote: "חיוב חודשי.",
    monthly: "חודשי",
    yearly: "שנתי · חוסכים 50%",
    perMonth: "לחודש",
    perYear: "לשנה",
    storeApple: "App Store",
    storePlay: "Google Play",
    free: {
      name: "חינם",
      desc: "לילד אחד, כל עוד תרצו.",
      price: "חינם",
      cadence: "ילד אחד, ללא הגבלת זמן",
      features: ["פרופיל לילד אחד", "מענה ללא הגבלה, בקול או בהקלדה", "היסטוריה מלאה לילד"],
    },
    premium: {
      name: "פרימיום",
      desc: "הכול, לכל החבורה.",
      badge: "הכי משתלם",
      features: [
        "ילדים ללא הגבלה",
        "סיכום יומי ושבועי",
        "ביטול בכל עת",
      ],
    },
  },
  faq: {
    heading: "השאלות שכל הורה שואל",
    items: [
      {
        q: "זה תחליף לטיפול או לייעוץ רפואי?",
        a: "לא. Kidsit היא כלי הדרכת הורים מבוסס AI לרגע עצמו, כמו התקף זעם, מאבק שינה או ריב בין אחים. היא לא טיפול, לא ייעוץ רפואי או פסיכולוגי, ולא תחליף למדריכת הורים או לאיש מקצוע מוסמך. אם משהו נוגע לבטיחות, להתפתחות או לבריאות הנפשית, האפליקציה מפנה לרופא ילדים או לאיש מקצוע מוסמך.",
        link: {
          label: "איזו עזרה מתאימה לכם — הדרכת הורים, טיפול או אפליקציה",
          href: "/he/blog/hadrachat-horim",
        },
      },
      {
        q: "מאיפה מגיעות העצות?",
        a: "ההדרכה מבוססת על עשרות שנים של מחקר בהתפתחות הילד ועל גישות הורות מוכרות: קודם אמפתיה, אחר כך עצה. הטון הוא של חבר רגוע עם רקע בפסיכולוגיה התפתחותית, לא דוח קליני ולא הרצאה.",
      },
      {
        q: "מה קורה עם מה שאני מספר?",
        a: "ההקלטה מתומללת באופן זמני ולא נשמרת אצלנו. הרגעים ופרופילי הילדים נשמרים במכשיר שלכם. בלי פרסומות, בלי מכירת מידע, ושום דבר שאתם אומרים לא משמש לאימון מודלים.",
        link: { label: "איך מטפלים בקול", href: "/he/privacy#voice" },
      },
      {
        q: "מה זה הסיכום היומי או השבועי?",
        a: "הסיכום הוא חלק מפרימיום. מפעילים אותו בהגדרות ובוחרים שבועי או יומי. הסיכום נבנה במכשיר עבור הילד הפתוח, מהרגעים שכבר שמורים שם, לשבוע הנוכחי או להיום, בלי קריאה למודל. הוא סופר כל סוג מצב לפי עזר, לא עזר או בלי דירוג, ומוסיף עד שלושה משפטים קבועים על מה שבולט. באפליקציה אפשר גם לקבוע תזכורת מקומית עם משפט קבוע, בלי שם הילד.",
      },
      {
        q: "מה אפשר לעשות בחינם?",
        a: "Kidsit AI חינם לילד אחד, ללא הגבלת זמן ובלי הרשמה: מענה ללא הגבלה והיסטוריה של הילד. פרימיום מוסיף ילדים ללא הגבלה וסיכום יומי/שבועי. ביטול בכל רגע. באייפון: הגדרות ← [השם שלכם] ← מנויים. באנדרואיד: Google Play ← פרופיל ← תשלומים ומנויים ← מנויים.",
      },
      {
        q: "יש גרסה לאנדרואיד?",
        a: `כן. Kidsit AI זמינה גם לאייפון וגם לאנדרואיד, מורידים מה-App Store או מ-Google Play. אותה אפליקציה, אותו מאמן, בכל טלפון. יש שאלות? כתבו לנו: ${SUPPORT_EMAIL}.`,
      },
    ],
  },
  footer: {
    label: "תחתית",
    switchLabel: "English",
    switchHref: "/en",
    switchLang: "en",
    tagline: "הדרכה רגועה לרגעים הקשים. נבנה על ידי הורה, בשביל הורים.",
    links: [
      { label: "תכונות", href: "#features" },
      { label: "מחירים", href: "#pricing" },
      { label: "איך זה עובד", href: "#demo" },
      { label: "שאלות נפוצות", href: "#faq" },
      { label: "בלוג", href: "/he/blog" },
      { label: "הדרכת הורים", href: "/he/blog/hadrachat-horim" },
      { label: "פרטיות", href: "/he/privacy" },
      { label: "אודות", href: "/he/about" },
      { label: "מדיניות עריכה", href: "/he/editorial-policy" },
      { label: "תנאי שימוש", href: "/he/terms" },
      { label: "תמיכה", href: "/he/support" },
      { label: "הצהרת נגישות", href: "/he/accessibility" },
      { label: "צרו קשר", href: `mailto:${SUPPORT_EMAIL}` },
    ],
    disclaimer:
      "© 2026 Kidsit.ai. האפליקציה אינה תחליף לייעוץ מקצועי, רפואי או פסיכולוגי. היא נועדה להעניק להורים הדרכה חכמה, רגישה ומעשית להתמודדות עם סיטואציות יומיומיות בזמן אמת.",
  },
  legal: {
    back: "חזרה ל-",
    home: "/he",
  },
};

export const dictionaries: Record<Lang, Dict> = { en, he };
