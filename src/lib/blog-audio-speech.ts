import type { Lang } from "@/dictionaries";

/** The BCP-47 tag handed to the browser for each page language. */
export const SPEECH_LANG: Record<Lang, string> = { he: "he-IL", en: "en-US" };

/** Android reports "he_IL", old Chrome and some iOS builds report "iw". Compare on the primary subtag only. */
const PRIMARY: Record<Lang, string[]> = { he: ["he", "iw"], en: ["en"] };

type VoiceLike = { lang: string; default?: boolean };

/** First voice that speaks the page language, preferring an exact he-IL / en-US match. */
export function pickVoice<T extends VoiceLike>(voices: readonly T[], lang: Lang): T | null {
  const primary = (v: T) => v.lang.toLowerCase().replace("_", "-").split("-")[0];
  const matching = voices.filter((v) => PRIMARY[lang].includes(primary(v)));
  const exact = SPEECH_LANG[lang].toLowerCase();
  return matching.find((v) => v.lang.toLowerCase().replace("_", "-") === exact) ?? matching[0] ?? null;
}

/**
 * Splits the post text into utterances. One per paragraph, and paragraphs longer than `max` are cut at
 * sentence ends (then at spaces): Chrome on Android and desktop can stop a long utterance part-way.
 */
export function speechChunks(parts: readonly string[], max = 220): string[] {
  const out: string[] = [];
  for (const raw of parts) {
    const text = raw.replace(/\s+/g, " ").trim();
    if (!text) continue;
    if (text.length <= max) {
      out.push(text);
      continue;
    }
    let current = "";
    for (const sentence of text.match(/[^.!?…؟]+[.!?…؟]*["'”»)]*\s*/g) ?? [text]) {
      if ((current + sentence).length <= max) {
        current += sentence;
        continue;
      }
      if (current.trim()) out.push(current.trim());
      current = "";
      let rest = sentence;
      while (rest.length > max) {
        const cut = rest.lastIndexOf(" ", max);
        const at = cut > 0 ? cut : max;
        out.push(rest.slice(0, at).trim());
        rest = rest.slice(at);
      }
      current = rest;
    }
    if (current.trim()) out.push(current.trim());
  }
  return out;
}

/** SpeechSynthesisErrorEvent.error values that mean "stopped on purpose", not "cannot speak". */
export function isSpeechAbort(error: string | undefined): boolean {
  return error === "canceled" || error === "interrupted";
}
