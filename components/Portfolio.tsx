"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SECTION_IDS, type SectionId } from "@/lib/content";
import { useI18n } from "@/lib/i18n";
import Footer from "./Footer";
import ForestSection from "./ForestSection";
import SectionPanel from "./SectionPanel";
import SwarmHero from "./SwarmHero";

export default function Portfolio() {
  const { t } = useI18n();
  const [active, setActive] = useState<SectionId | null>(null);
  const [focusProject, setFocusProject] = useState<string | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const open = useCallback((id: SectionId, trigger: HTMLElement) => {
    returnFocus.current = trigger;
    setFocusProject(null);
    setActive(id);
    history.replaceState(null, "", `#${id}`);
  }, []);

  /** From the tree: open the Projects panel with one project expanded. */
  const openProject = useCallback((projectId: string, trigger: HTMLElement) => {
    returnFocus.current = trigger;
    setFocusProject(projectId);
    setActive("projects");
    history.replaceState(null, "", "#projects");
  }, []);

  const close = useCallback(() => {
    setActive(null);
    history.replaceState(null, "", window.location.pathname + window.location.search);
    requestAnimationFrame(() => returnFocus.current?.focus());
  }, []);

  // Deep links: /#projects opens the Projects panel directly (handy for sharing).
  useEffect(() => {
    const fromHash = () => {
      const id = window.location.hash.slice(1) as SectionId;
      if ((SECTION_IDS as readonly string[]).includes(id)) setActive(id);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  return (
    <>
      <a
        href="#sections"
        className="sr-only z-50 rounded bg-neon px-3 py-2 text-space-950 focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
      >
        {t.ui.skip}
      </a>
      <main>
        <SwarmHero activeId={active} onOpen={open} />
        <ForestSection onProject={openProject} />
      </main>
      <Footer />
      <SectionPanel id={active} projectId={focusProject} onClose={close} />
    </>
  );
}
