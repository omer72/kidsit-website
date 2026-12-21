/**
 * Rasterize blog share cards into public/og/<lang>/<slug>.png.
 *
 * Satori does not run Unicode bidi, so Hebrew lines go through visualOrder()
 * inside renderBlogCoverPng and are right-aligned. English stays centered.
 *
 * Usage: npx tsx scripts/render-blog-covers.tsx he/preida-bagan he/kibui-masach
 * With no arguments, rewrites the Hebrew cards whose committed pixels were
 * letter-reversed or centered instead of right-aligned.
 */
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { renderBlogCoverPng } from "../src/lib/blog-cover";
import type { TextDir } from "../src/lib/rtl-visual";

const ROOT = join(import.meta.dirname, "..");

/**
 * Logical title lines for cards this script rewrites. Other covers in
 * public/og were already in visual order and right-aligned; they are left
 * as committed. Add a key here before regenerating another card.
 * OUT_DIR writes previews instead of public/og.
 */
const COVERS: Record<string, { dir: TextDir; lines: string[] }> = {
  "he/preida-bagan": {
    dir: "rtl",
    lines: ["ילד בוכה בפרידה בגן?", "משפט פרידה קצר שעובד בבוקר"],
  },
  "he/kibui-masach": {
    dir: "rtl",
    lines: ["הילד מתפרק כשמכבים את המסך?", "מה אומרים לפני, בזמן ואחרי"],
  },
  "en/time-out-vs-time-in": {
    dir: "ltr",
    lines: ["Time-Out or Time-In?", "What to Say at Ages 2–7"],
  },
  "he/sfira-ad-shalosh": {
    dir: "rtl",
    lines: ["לספור עד 3 כבר לא עובד?", "מה להגיד במקום, ולמה זה משנה"],
  },
  "he/shoad-madbekot-prasim": {
    dir: "rtl",
    lines: ["מדבקה על כל דבר טוב?", "מה המחקר אומר על \"שוחד הורי\""],
  },
  "he/meltdown-chushi-o-hitkef-zaam": {
    dir: "rtl",
    lines: ["התקף זעם או קריסה חושית?", "איך מבדילים, ומה עושים בכל שלב"],
  },
  "he/tayeem-aut-o-tayeem-ein": {
    dir: "rtl",
    lines: ["טיים אאוט או טיים אין?", "מה אומרים במקום לשלוח לחדר"],
  },
  "he/bimkom-iyumim": {
    dir: "rtl",
    lines: ["במקום איומים:", "מה להגיד במקום «אם לא… אז»"],
  },
  "en/instead-of-threats": {
    dir: "ltr",
    lines: ["What to Say Instead of Threats", "Swap “If You Don't…” for Words That Work"],
  },
  "he/hadrachat-horim-online": {
    dir: "rtl",
    lines: ["הדרכת הורים אונליין ובזום", "איך זה עובד ולמי זה מתאים"],
  },
  "he/yeled-mitparek-bematanot": {
    dir: "rtl",
    lines: ["הילד מתפרק בפתיחת מתנות?", "מה אומרים ברגע, לפני ואחרי"],
  },
  "en/toddler-meltdown-opening-presents": {
    dir: "ltr",
    lines: ["Meltdown Opening Presents?", "What to Say Before, During and After"],
  },
  "he/siyutim-ba-layla": {
    dir: "rtl",
    lines: ["פעוט מתעורר בלילה מסיוט?", "מה אומרים, איך יודעים מה זה, ולמה פתאום"],
  },
  "en/toddler-nightmares": {
    dir: "ltr",
    lines: ["Toddler Nightmares Every Night?", "What to Say, How to Tell, and Why"],
  },
  "he/yeled-lo-rotze-lelechet-lebeit-sefer": {
    dir: "rtl",
    lines: ["ילד לא רוצה ללכת לבית ספר?", "מה אומרים בבוקר, ואיך מבררים מה קורה"],
  },
  "en/child-wont-go-to-school": {
    dir: "ltr",
    lines: ["Child Won't Go to School?", "What to Say in the Morning, and Why"],
  },
  "he/lachatz-boker": {
    dir: "rtl",
    lines: ["לחץ בוקר:", "איך יוצאים מהבית בלי צעקות"],
  },
  "en/morning-rush-without-yelling": {
    dir: "ltr",
    lines: ["Morning Rush:", "Leaving the House Without Yelling"],
  },
  "he/yeled-lo-rotze-lishon": {
    dir: "rtl",
    lines: ["ילד לא רוצה לישון:", "מה לעשות הערב, ומה להגיד"],
  },
  "en/child-wont-go-to-sleep": {
    dir: "ltr",
    lines: ["Child Won't Go to Sleep?", "What to Do Tonight"],
  },
};

const AFFECTED = ["he/preida-bagan", "he/kibui-masach"];

async function fontFor(text: string): Promise<ArrayBuffer> {
  const css = await (
    await fetch(`https://fonts.googleapis.com/css2?family=Fredoka:wght@600&text=${encodeURIComponent(text)}`)
  ).text();
  const url = css.match(/src: url\((.+?)\) format/)?.[1];
  if (!url) throw new Error("Fredoka was not found");
  return (await fetch(url)).arrayBuffer();
}

async function main() {
  const keys = process.argv.slice(2);
  const selected = keys.length > 0 ? keys : AFFECTED;
  for (const key of selected) {
    if (!COVERS[key]) throw new Error(`no cover copy for ${key}`);
  }
  const icon = `data:image/png;base64,${(await readFile(join(ROOT, "public/icon-512.png"))).toString("base64")}`;
  const sample = selected.map((key) => ["Kidsit blog בלוג", ...COVERS[key].lines].join("")).join("");
  const font = await fontFor(sample);
  for (const key of selected) {
    const cover = COVERS[key];
    const png = await renderBlogCoverPng({ ...cover, font, icon });
    const dest = process.env.OUT_DIR
      ? join(process.env.OUT_DIR, `${key.replace("/", "-")}.png`)
      : join(ROOT, "public/og", `${key}.png`);
    await writeFile(dest, png);
    console.log(`wrote ${dest} (${png.length} bytes)`);
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
