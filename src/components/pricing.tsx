"use client";

// Billing toggle pattern adapted from 21st.dev pricing-section (kokonutd/867),
// restyled to the kidsit sticker system.
import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { m, spring, useStagger, Reveal } from "./motion";
import type { Dict, Lang } from "@/dictionaries";
import { PREMIUM_PRICE } from "@/lib/premium-prices";
import { HOME_PAGE } from "@/lib/store-links";
import { StoreBadges } from "./store-badges";

function BillingToggle({
  yearly,
  onChange,
  t,
}: {
  yearly: boolean;
  onChange: (v: boolean) => void;
  t: Dict["pricing"];
}) {
  return (
    <div
      role="group"
      aria-label={t.toggleLabel}
      className="inline-flex rounded-xl border-2 border-ink bg-white p-1 shadow-sticker-sm"
    >
      {([false, true] as const).map((isYearly) => {
        const active = yearly === isYearly;
        return (
          <button
            key={String(isYearly)}
            className="relative min-h-11 px-4 py-2.5 text-sm font-extrabold"
            aria-pressed={active}
            onClick={() => onChange(isYearly)}
          >
            {active && (
              <m.span
                layoutId="billing-thumb"
                className="absolute inset-0 rounded-lg bg-sunny"
                transition={spring}
              />
            )}
            <span className="relative">{isYearly ? t.yearly : t.monthly}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Pricing({ t, lang }: { t: Dict["pricing"]; lang: Lang }) {
  const [yearly, setYearly] = useState(true);
  const { parent, child } = useStagger();
  const period = yearly ? "yearly" : "monthly";

  return (
    <section id="pricing" className="mx-auto max-w-6xl px-5 py-20 sm:px-6">
      <Reveal>
        <h2 className="min-w-0 text-balance break-words font-display text-3xl font-semibold sm:text-4xl lg:text-5xl">{t.heading}</h2>
        <p className="mt-3 max-w-md text-lg font-bold text-ink/70">{t.sub}</p>
        <div className="mt-6">
          <BillingToggle yearly={yearly} onChange={setYearly} t={t} />
        </div>
      </Reveal>

      <m.div
        className="mt-10 grid items-stretch gap-6 md:grid-cols-2 lg:w-10/12"
        variants={parent}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.2 }}
      >
        <m.div variants={child}>
          <article className="flex h-full flex-col rounded-3xl border-2 border-ink bg-white p-6 shadow-sticker">
            {/* Physical right margin on phones keeps copy out of the fixed Nagish column (60px + 10px). */}
            <div className="flex flex-1 flex-col max-md:mr-[4.5rem]">
            <h3 className="font-display text-xl font-semibold">{t.free.name}</h3>
            <p className="mt-1 text-sm font-bold text-ink-muted">{t.free.desc}</p>
            <p className="mt-4">
              <span className="font-display text-4xl font-semibold">{t.free.price}</span>{" "}
              <span className="font-bold text-ink-muted">{t.free.cadence}</span>
            </p>
            <ul className="mt-5 flex-1 space-y-2">
              {t.free.features.map((f) => (
                <li key={f} className="flex gap-2 font-bold">
                  <span className="text-mint" aria-hidden>✓</span>
                  {f}
                </li>
              ))}
            </ul>
            </div>
            <StoreBadges lang={lang} link={{ medium: "home", page: HOME_PAGE, placement: "pricing_free" }} clearNagish className="mt-6" />
          </article>
        </m.div>

        <m.div variants={child}>
          <article className="relative flex h-full flex-col rounded-3xl border-2 border-ink bg-grape p-6 text-white shadow-sticker-lg md:-rotate-1">
            <AnimatePresence>
              {yearly && (
                <m.span
                  className="absolute -top-4 right-6 rotate-2 rounded-lg border-2 border-ink bg-sunny px-3 py-1 text-sm font-extrabold text-ink shadow-sticker-sm"
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6 }}
                  transition={spring}
                >
                  {t.premium.badge}
                </m.span>
              )}
            </AnimatePresence>
            {/* Physical right margin on phones keeps the App Store price row out of the fixed Nagish column (60px + 10px). */}
            <div className="flex flex-1 flex-col max-md:mr-[4.5rem]">
            <h3 className="font-display text-xl font-semibold">{t.premium.name}</h3>
            <p className="mt-1 text-sm font-bold text-white/90">{t.premium.desc}</p>
            {lang === "he" ? (
              <ul className="mt-4 space-y-3" aria-live="polite">
                {(
                  [
                    { store: t.storePlay, price: PREMIUM_PRICE.he.play[period] },
                    { store: t.storeApple, price: PREMIUM_PRICE.he.appStore[period] },
                  ] as const
                ).map((row) => (
                  <li key={row.store} className="min-w-0">
                    <m.span
                      key={`${row.store}-${period}`}
                      className="block font-display text-3xl font-semibold sm:text-4xl"
                      initial={{ y: 10, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ duration: 0.25, ease: "easeOut" }}
                    >
                      {row.price}
                    </m.span>
                    <span className="font-bold text-white/90">
                      {yearly ? t.perYear : t.perMonth} ב-{row.store}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4" aria-live="polite">
                <m.span
                  key={period}
                  className="inline-block font-display text-4xl font-semibold"
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                >
                  {PREMIUM_PRICE.en[period]}
                </m.span>{" "}
                <span className="font-bold text-white/90">
                  {yearly ? t.perYear : t.perMonth}
                </span>
              </p>
            )}
            <p className="mt-1 text-sm font-bold text-white/90" aria-live="polite">
              {yearly ? t.yearlyNote : t.monthlyNote}
            </p>
            <ul className="mt-5 flex-1 space-y-2">
              {t.premium.features.map((f) => (
                <li key={f} className="flex gap-2 font-bold">
                  <span className="text-sunny" aria-hidden>✓</span>
                  {f}
                </li>
              ))}
            </ul>
            </div>
            <StoreBadges lang={lang} link={{ medium: "home", page: HOME_PAGE, placement: "pricing_premium" }} clearNagish className="mt-6" />
          </article>
        </m.div>
      </m.div>
    </section>
  );
}
