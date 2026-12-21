"use client";

import Image from "next/image";
import { content } from "@/lib/content";
import { useI18n } from "@/lib/i18n";

export default function About(_props: { initialId?: string | null }) {
  const { t } = useI18n();
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-5">
        <Image
          src={content.links.photo}
          alt={t.about.photoAlt}
          width={442}
          height={600}
          className="h-28 w-24 shrink-0 rounded-2xl border border-neon/30 object-cover"
          priority
        />
        <div>
          <p className="font-display text-xl font-semibold text-white">{t.hero.name}</p>
          <p className="mt-1 text-sm text-neon">{t.hero.role}</p>
        </div>
      </div>
      {t.about.paragraphs.map((p) => (
        <p key={p} className="leading-relaxed text-slate-300">{p}</p>
      ))}
      <dl className="grid gap-3 sm:grid-cols-2">
        {t.about.facts.map((f) => (
          <div key={f.label} className="rounded-xl border border-slate-800 bg-space-800/50 p-3">
            <dt className="text-xs uppercase tracking-wider text-slate-500">{f.label}</dt>
            <dd className="mt-1 text-sm text-slate-200">{f.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
