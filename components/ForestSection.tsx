"use client";

import { useI18n } from "@/lib/i18n";
import { useSky } from "@/lib/sky";
import ContactForm from "./ContactForm";
import ExperienceTree from "./ExperienceTree";
import { ExternalLink } from "./sections/ui";
import { content } from "@/lib/content";

// Fixed positions so the server and browser agree.
const FIREFLIES = Array.from({ length: 18 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  top: (i * 53 + 7) % 100,
  delay: (i * 0.7) % 6,
}));

export default function ForestSection({ onProject }: { onProject: (id: string, trigger: HTMLElement) => void }) {
  const { t } = useI18n();
  const sky = useSky();
  const glow = sky && (sky.phase === "night" || sky.phase === "dusk");

  return (
    <section id="forest" aria-labelledby="forest-title" className="relative overflow-hidden bg-[#06140f] bg-[linear-gradient(180deg,#06140f_0%,#081a14_40%,#050f0b_100%)]">
      {glow && (
        <div aria-hidden className="pointer-events-none absolute inset-0">
          {FIREFLIES.map((f, i) => (
            <span key={i} className="firefly" style={{ left: `${f.left}%`, top: `${f.top}%`, animationDelay: `${f.delay}s` }} />
          ))}
        </div>
      )}

      <header className="relative mx-auto max-w-3xl px-6 pb-4 pt-20 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-green-400">{t.forest.eyebrow}</p>
        <h2 id="forest-title" className="mt-3 font-display text-3xl font-bold text-white md:text-4xl">
          {t.forest.title}
        </h2>
        <p className="mt-3 text-slate-300">{t.forest.intro}</p>
        {sky && (
          <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-slate-700 bg-space-900/50 px-3 py-1 text-xs text-slate-400">
            <span aria-hidden>{sky.phase === "night" ? "☾" : sky.phase === "day" ? "☀" : "◐"}</span>
            {t.forest.sky} · <span dir="ltr">{sky.time}</span> · {t.forest.phases[sky.phase]}
          </p>
        )}
      </header>

      <div className="relative py-10 lg:py-0">
        <ExperienceTree onProject={onProject} />
      </div>

      {/* Ground station: contact in the clearing */}
      <div id="ground-station" className="relative mx-auto max-w-2xl px-6 pb-24 pt-16">
        <div className="rounded-3xl border border-neon/20 bg-space-900/60 p-6 shadow-[0_0_60px_rgba(94,234,212,0.06)] backdrop-blur md:p-8">
          <h2 className="font-display text-2xl font-semibold text-white">{t.contactForm.title}</h2>
          <p className="mb-5 mt-2 text-sm text-slate-300">{t.contactForm.intro}</p>
          <ContactForm />
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-t border-slate-800 pt-4 text-sm">
            <ExternalLink href={`mailto:${content.links.email}`}>{content.links.email}</ExternalLink>
            <ExternalLink href={content.links.linkedin}>LinkedIn</ExternalLink>
            <ExternalLink href={content.links.github}>GitHub</ExternalLink>
          </div>
        </div>
      </div>
    </section>
  );
}
