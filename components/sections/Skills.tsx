"use client";

import { content } from "@/lib/content";
import { useI18n } from "@/lib/i18n";
import { Chip } from "./ui";

export default function Skills(_props: { initialId?: string | null }) {
  const { t } = useI18n();
  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-400">{t.skills.intro}</p>
      {content.skills.map((g) => (
        <section key={g.id}>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">{t.skills.groups[g.id]}</h3>
          <div className="flex flex-wrap gap-2">{g.items.map((s) => <Chip key={s}>{s}</Chip>)}</div>
        </section>
      ))}
      <section>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">{t.skills.spokenTitle}</h3>
        <ul className="flex flex-wrap gap-2 text-sm text-slate-200">
          {t.skills.spoken.map((s) => (
            <li key={s} className="rounded-full border border-slate-700 px-3 py-1">{s}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
