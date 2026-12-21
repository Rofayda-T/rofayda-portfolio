"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, type KeyboardEvent } from "react";
import type { SectionId } from "@/lib/content";
import { useI18n } from "@/lib/i18n";
import About from "./sections/About";
import Blog from "./sections/Blog";
import Contact from "./sections/Contact";
import Experience from "./sections/Experience";
import Projects from "./sections/Projects";
import Skills from "./sections/Skills";

const BODIES: Record<SectionId, (props: { initialId?: string | null }) => JSX.Element> = {
  about: About,
  projects: Projects,
  experience: Experience,
  skills: Skills,
  contact: Contact,
  blog: Blog,
};

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function SectionPanel({ id, projectId, onClose }: { id: SectionId | null; projectId?: string | null; onClose: () => void }) {
  const { t } = useI18n();
  const reduced = useReducedMotion();
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const from = t.dir === "rtl" ? "-100%" : "100%";

  useEffect(() => {
    if (!id) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
    };
  }, [id]);

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== "Tab" || !panelRef.current) return;
    const nodes = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (nodes.length === 0) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const Body = id ? BODIES[id] : null;

  return (
    <AnimatePresence>
      {id && Body && (
        <>
          <motion.div
            key="backdrop"
            className="fixed inset-0 z-40 bg-space-950/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden
          />
          <motion.aside
            key="panel"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="panel-title"
            onKeyDown={onKeyDown}
            className="fixed inset-y-0 end-0 z-50 flex w-full max-w-xl flex-col border-s border-neon/20 bg-space-900/95 shadow-[0_0_60px_rgba(0,0,0,0.6)] backdrop-blur-xl"
            initial={reduced ? { opacity: 0 } : { x: from }}
            animate={reduced ? { opacity: 1 } : { x: 0 }}
            exit={reduced ? { opacity: 0 } : { x: from }}
            transition={{ type: "spring", stiffness: 260, damping: 32 }}
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
              <h2 id="panel-title" className="font-display text-2xl font-semibold text-white">
                {t.nav[id]}
              </h2>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                className="rounded-full p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon"
                aria-label={t.ui.close}
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <div key={id} className="flex-1 overflow-y-auto px-6 py-6">
              <Body initialId={projectId} />
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
