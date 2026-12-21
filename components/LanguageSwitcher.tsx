"use client";

import { LANGS, type Lang } from "@/lib/content";
import { useI18n } from "@/lib/i18n";

const SHORT: Record<Lang, string> = { en: "EN", ar: "عربي", tr: "TR" };

export default function LanguageSwitcher() {
  const { lang, setLang, t } = useI18n();
  return (
    <div role="group" aria-label={t.ui.language} className="flex rounded-full border border-slate-600/60 bg-space-900/70 p-0.5 backdrop-blur">
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={lang === l}
          onClick={() => setLang(l)}
          className={`rounded-full px-3 py-1 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon ${
            lang === l ? "bg-neon text-space-950" : "text-slate-300 hover:text-white"
          }`}
        >
          {SHORT[l]}
        </button>
      ))}
    </div>
  );
}
