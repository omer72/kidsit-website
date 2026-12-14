"use client";

import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/dictionaries";
import { isSpeechAbort, pickVoice, SPEECH_LANG, speechChunks } from "@/lib/blog-audio-speech";
import { readConsent } from "@/lib/consent";

/** Browser speech for posts without a generated file. Set to false if its quality is poor. */
export const SPEECH_FALLBACK = true;

const RATES = [1, 1.25, 1.5] as const;
const RATE_KEY = "kidsit.blogAudioRate";

const COPY = {
  he: {
    rate: "מהירות הקראה",
    readAloud: "הקראה בקול",
    stop: "עצירת ההקראה",
    unavailable: "הקראה בעברית לא זמינה בדפדפן הזה.",
  },
  en: {
    rate: "Playback speed",
    readAloud: "Read aloud",
    stop: "Stop reading",
    unavailable: "Read aloud isn't available in this browser.",
  },
} as const;

function storedRate(): number {
  try {
    const value = Number(window.localStorage.getItem(RATE_KEY));
    return (RATES as readonly number[]).includes(value) ? value : 1;
  } catch {
    return 1;
  }
}

/** GA4 event, only with analytics consent and only when gtag.js is loaded (same gate as store_click). */
function track(name: "blog_audio_play" | "blog_audio_complete", params: { lang: Lang; slug: string; rate: number }) {
  if (typeof window.gtag !== "function" || !readConsent()?.analytics) return;
  try {
    window.gtag("event", name, params);
  } catch {
    /* analytics never breaks playback */
  }
}

type Props = { lang: Lang; slug: string; title: string; audio: { src: string; label: string } | null };

/**
 * "Listen" under the post title: the generated MP3 with native controls and 1× / 1.25× / 1.5×, or,
 * when the post has no file yet, a small browser read-aloud button. The button shows whenever the
 * browser has speech synthesis at all; if it has no voice for the page language the browser's default
 * is asked to read with lang="he-IL" / "en-US", and a short message replaces the button's action if it cannot.
 */
export function BlogAudio({ lang, slug, title, audio }: Props) {
  if (audio) return <AudioPlayer lang={lang} slug={slug} src={audio.src} label={audio.label} />;
  return SPEECH_FALLBACK ? <ReadAloud lang={lang} title={title} /> : null;
}

function AudioPlayer({ lang, slug, src, label }: { lang: Lang; slug: string; src: string; label: string }) {
  const ref = useRef<HTMLAudioElement>(null);
  const played = useRef(false);
  const [rate, setRate] = useState(1);
  const ui = COPY[lang];

  useEffect(() => setRate(storedRate()), []);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // defaultPlaybackRate survives the load that preload="none" defers until the first play.
    el.defaultPlaybackRate = rate;
    el.playbackRate = rate;
  }, [rate]);

  const choose = (next: number) => {
    setRate(next);
    try {
      window.localStorage.setItem(RATE_KEY, String(next));
    } catch {
      /* private mode: the choice lasts this page view */
    }
  };

  return (
    <div className="blog-audio mt-6 rounded-2xl border-2 border-ink bg-white p-4 shadow-sticker-sm">
      <p id="blog-audio-label" className="font-display text-base font-semibold">
        {label}
      </p>
      <audio
        ref={ref}
        controls
        preload="none"
        src={src}
        dir="ltr"
        aria-labelledby="blog-audio-label"
        className="mt-3 w-full"
        onPlay={() => {
          if (played.current) return;
          played.current = true;
          track("blog_audio_play", { lang, slug, rate });
        }}
        onEnded={() => track("blog_audio_complete", { lang, slug, rate })}
      />
      <div role="group" aria-label={ui.rate} className="mt-3 flex flex-wrap gap-2">
        {RATES.map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={rate === r}
            onClick={() => choose(r)}
            className={`min-h-11 min-w-14 rounded-full border-2 border-ink px-3 text-sm font-bold ${
              rate === r ? "bg-ink text-white" : "bg-white text-ink hover:bg-sunny"
            }`}
          >
            <span dir="ltr">{r}×</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** If the browser has no voice for the page language and nothing starts speaking within this time, say so. */
const NO_VOICE_TIMEOUT_MS = 4000;

type SpeechState = "idle" | "speaking" | "unavailable";

function ReadAloud({ lang, title }: { lang: Lang; title: string }) {
  const [supported, setSupported] = useState(false);
  const [state, setState] = useState<SpeechState>("idle");
  const timer = useRef<number | undefined>(undefined);
  const ui = COPY[lang];

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") return;
    setSupported(true);
    const synth = window.speechSynthesis;
    return () => {
      window.clearTimeout(timer.current);
      synth.cancel();
    };
  }, [lang]);

  if (!supported) return null;

  const toggle = () => {
    const synth = window.speechSynthesis;
    window.clearTimeout(timer.current);
    if (state === "speaking") {
      synth.cancel();
      setState("idle");
      return;
    }
    // Looked up on click: Android Chrome fills the voice list late, and may never fire voiceschanged.
    const voice = pickVoice(synth.getVoices(), lang);
    // One utterance per paragraph, long ones cut at sentence ends: long utterances stop early in some browsers.
    // The post body is rendered as several .blog-prose blocks (the call to action splits it), so read both (not the sources list).
    const body = Array.from(document.querySelectorAll<HTMLElement>(".blog-prose:not(.blog-sources)"), (el) => el.innerText).join("\n");
    const chunks = speechChunks([title, ...body.split(/\n+/)]);
    let started = false;
    let failed = false;
    const fail = () => {
      if (failed) return;
      failed = true;
      window.clearTimeout(timer.current);
      synth.cancel();
      setState("unavailable");
    };
    synth.cancel();
    chunks.forEach((part, i) => {
      const u = new SpeechSynthesisUtterance(part);
      u.lang = SPEECH_LANG[lang];
      if (voice) u.voice = voice;
      u.onstart = () => {
        started = true;
        window.clearTimeout(timer.current);
      };
      u.onerror = (ev) => {
        if (!isSpeechAbort(ev.error)) fail();
      };
      if (i === chunks.length - 1) u.onend = () => !failed && setState("idle");
      synth.speak(u);
    });
    setState("speaking");
    if (!voice) timer.current = window.setTimeout(() => !started && fail(), NO_VOICE_TIMEOUT_MS);
  };

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={toggle}
        disabled={state === "unavailable"}
        aria-pressed={state === "speaking"}
        className="inline-flex min-h-11 items-center rounded-full border-2 border-ink bg-white px-4 text-sm font-bold text-ink hover:bg-sunny disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-white"
      >
        {state === "speaking" ? ui.stop : ui.readAloud}
      </button>
      {state === "unavailable" && (
        <p role="status" className="mt-2 text-sm text-ink-muted">
          {ui.unavailable}
        </p>
      )}
    </div>
  );
}
