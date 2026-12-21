"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { content, formatMonth } from "@/lib/content";
import { useI18n } from "@/lib/i18n";
import { Chip, ExternalLink } from "./ui";

export default function Projects({ initialId }: { initialId?: string | null }) {
  const { t, lang } = useI18n();
  const [openId, setOpenId] = useState<string | null>(initialId ?? content.projects[0]?.id ?? null);
  const listRef = useRef<HTMLUListElement>(null);

  // Opened from a leaf on the tree: bring that project into view.
  useEffect(() => {
    if (initialId) listRef.current?.querySelector(`[data-project="${initialId}"]`)?.scrollIntoView({ block: "center" });
  }, [initialId]);

  return (
    <div>
      <p className="mb-5 text-sm text-slate-400">{t.projects.intro}</p>
      <ul ref={listRef} className="space-y-3">
        {content.projects.map((p) => {
          const text = t.projects.items[p.id];
          const open = openId === p.id;
          const bodyId = `project-${p.id}`;
          return (
            <li key={p.id} data-project={p.id} className={`rounded-2xl border transition ${open ? "border-neon/50 bg-space-800/70" : "border-slate-800 bg-space-800/30"}`}>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={bodyId}
                onClick={() => setOpenId(open ? null : p.id)}
                className="flex w-full items-start justify-between gap-4 rounded-2xl p-4 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon"
              >
                <span>
                  <span className="block font-display text-lg font-semibold text-white">{text.name}</span>
                  <span className="mt-1 block text-xs text-slate-400">{formatMonth(p.date, lang)}</span>
                </span>
                <svg viewBox="0 0 24 24" className={`mt-1 h-5 w-5 shrink-0 text-slate-400 transition-transform ${open ? "rotate-45 text-neon" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                </svg>
              </button>
              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    id={bodyId}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <div className="space-y-4 px-4 pb-4">
                      <p className="text-sm leading-relaxed text-slate-300">{text.summary}</p>
                      <ul className="space-y-1.5 text-sm text-slate-300">
                        {text.highlights.map((h) => (
                          <li key={h} className="flex gap-2">
                            <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-signal" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="flex flex-wrap gap-1.5">
                        {p.tech.map((x) => <Chip key={x}>{x}</Chip>)}
                      </div>
                      {p.repo ? (
                        <ExternalLink href={p.repo} className="text-sm font-medium">{t.ui.viewRepo}</ExternalLink>
                      ) : (
                        <ExternalLink href={content.links.github} className="text-sm text-slate-400">{t.ui.repoSoon}</ExternalLink>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
