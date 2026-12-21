"use client";

import { content, formatMonth } from "@/lib/content";
import { useI18n } from "@/lib/i18n";

export default function Experience(_props: { initialId?: string | null }) {
  const { t, lang } = useI18n();
  return (
    <div>
      <p className="mb-6 text-sm text-slate-400">{t.experience.intro}</p>
      <ol className="relative space-y-6 border-s border-neon/25 ps-6">
        {content.experience.map((e) => {
          const x = t.experience.items[e.id];
          return (
            <li key={e.id} className="relative">
              <span aria-hidden className={`absolute -start-[1.85rem] top-1.5 h-3 w-3 rounded-full border-2 border-space-900 ${e.end ? "bg-neon/60" : "bg-signal"}`} />
              <h3 className="font-semibold text-white">{x.role}</h3>
              <p className="text-sm text-neon/90">{x.org} · {x.place}</p>
              <p className="mt-0.5 text-xs text-slate-500">
                {formatMonth(e.start, lang)} – {e.end ? formatMonth(e.end, lang) : t.ui.present}
              </p>
              <ul className="mt-2 list-disc space-y-1 ps-5 text-sm text-slate-300 marker:text-slate-600">
                {x.points.map((p) => <li key={p}>{p}</li>)}
              </ul>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
