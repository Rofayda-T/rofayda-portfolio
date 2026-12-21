"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import { content, formatMonth } from "@/lib/content";
import { useI18n } from "@/lib/i18n";

/**
 * Green AI tree. Trunk = degree (2022), branches = roles in date order (oldest lowest),
 * glowing leaves = projects. Coordinates are in a 1000 x 800 viewBox; ground is at y = 770.
 */
type Node = {
  id: string;
  kind: "role" | "project";
  side: "L" | "R";
  y: number; // where the branch leaves the trunk
  endX: number;
  leaf?: string; // project that grew on this role's branch
  minor?: boolean; // non-software roles get thinner branches
};

const NODES: Node[] = [
  { id: "customer-service", kind: "role", side: "L", y: 700, endX: 290, minor: true },
  { id: "mrbit-backend", kind: "role", side: "R", y: 640, endX: 715, leaf: "multivendor-ecommerce" },
  { id: "tour-guide", kind: "role", side: "L", y: 575, endX: 285, minor: true },
  { id: "mrbit-fullstack", kind: "role", side: "R", y: 510, endX: 720, leaf: "ai-social-saas" },
  { id: "drone-swarm", kind: "project", side: "L", y: 450, endX: 275 },
  { id: "sanad", kind: "role", side: "R", y: 380, endX: 720 },
  { id: "green-ai", kind: "project", side: "L", y: 320, endX: 285 },
  { id: "iso", kind: "role", side: "R", y: 250, endX: 710 },
];

const GROUND = 770;
// Stage height and tree width: the tree fits the screen height, labels use the space beside it.
const STAGE_H = "min(100vh - 56px, 56vw)";
const TREE_W = `(${STAGE_H}) * 1.25`;
const TOP = 120;
const LIFT = 40; // branches rise this much toward their tips
const trunkX = (y: number) => 500 + 9 * Math.sin(y / 120);

function trunkPath(): string {
  let d = `M${trunkX(GROUND).toFixed(1)} ${GROUND}`;
  for (let y = GROUND - 10; y >= TOP; y -= 10) d += `L${trunkX(y).toFixed(1)} ${y}`;
  return d;
}

function branchPath(n: Node): string {
  const sx = trunkX(n.y);
  const dir = n.side === "L" ? -1 : 1;
  const ey = n.y - LIFT;
  return `M${sx.toFixed(1)} ${n.y}C${(sx + dir * 90).toFixed(1)} ${n.y - 4},${(n.endX - dir * 90).toFixed(1)} ${ey},${n.endX} ${ey}`;
}

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

function cluster(cx: number, cy: number, count: number, spread: number, seed: number) {
  const r = rng(seed);
  return Array.from({ length: count }, () => {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * spread;
    return { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d * 0.7, rot: r() * 180, s: 0.7 + r() * 0.6, c: Math.floor(r() * 3) };
  });
}

const LEAF_COLORS = ["#22c55e", "#16a34a", "#4ade80"];
const TRUNK = trunkPath();
const CROWN = cluster(trunkX(TOP), TOP + 10, 34, 95, 9);
const ROOTS = [
  "M500 770C470 780 430 790 380 790",
  "M500 770C520 784 570 790 625 792",
  "M500 770C495 785 480 795 455 798",
];

export default function ExperienceTree({ onProject }: { onProject: (id: string, trigger: HTMLElement) => void }) {
  const { t, lang } = useI18n();
  const stageRef = useRef<HTMLDivElement>(null);

  const dates = (id: string) => {
    const e = content.experience.find((x) => x.id === id);
    if (e) return `${formatMonth(e.start, lang)} – ${e.end ? formatMonth(e.end, lang) : t.ui.present}`;
    const p = content.projects.find((x) => x.id === id);
    return p ? formatMonth(p.date, lang) : "";
  };

  // Grow the tree with the scroll (large screens, motion allowed). Otherwise it is simply fully grown.
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const stage = stageRef.current;
    if (!stage) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(stage);
      const tl = gsap.timeline({
        scrollTrigger: { trigger: stage, start: "top top", end: "+=150%", pin: true, scrub: 0.5 },
        defaults: { ease: "none" },
      });
      // Draw strokes using each path's real length (dash = length, offset length -> 0).
      const draw = (sel: string, at: number, duration: number) => {
        q(sel).forEach((el) => {
          const len = (el as unknown as SVGPathElement).getTotalLength();
          tl.fromTo(el, { strokeDasharray: len, strokeDashoffset: len, opacity: 0 }, { strokeDashoffset: 0, opacity: 1, duration }, at);
        });
      };
      const span = GROUND - TOP;
      const at = (y: number) => ((GROUND - y) / span) * 2; // time the trunk reaches height y
      draw(".tree-root", 0, 0.3);
      draw(".tree-trunk", 0.1, 2);
      tl.fromTo(q(".tree-roots-card"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.3 }, 0);
      NODES.forEach((n) => {
        const t0 = 0.1 + at(n.y);
        draw(`[data-branch="${n.id}"]`, t0, 0.45);
        tl.fromTo(q(`[data-leaves="${n.id}"] > *`), { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.3, stagger: 0.02, ease: "back.out(2)" }, t0 + 0.35)
          .fromTo(q(`[data-card="${n.id}"]`), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3 }, t0 + 0.3);
      });
      tl.fromTo(q(".tree-crown > *"), { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.5, stagger: 0.01, ease: "back.out(2)" }, 2.05)
        .to({}, { duration: 0.4 }); // hold the finished tree briefly before un-pinning
    });
    return () => mm.revert();
  }, []);

  const card = (n: Node) => {
    // Offset from the stage centre to just past the leaf cluster, in tree pixels.
    const off = `${((n.side === "L" ? 500 - n.endX : n.endX - 500) + 62) / 1000} * ${TREE_W}`;
    const style = {
      top: `${((n.y - LIFT) / 800) * 100}%`,
      width: `min(270px, calc(50% - ${off} - 8px))`,
      ...(n.side === "L" ? { right: `calc(50% + ${off})` } : { left: `calc(50% + ${off})` }),
    };
    const align = n.side === "L" ? "text-right items-end" : "text-left items-start";
    if (n.kind === "project") {
      const p = t.projects.items[n.id];
      return (
        <div key={n.id} data-card={n.id} style={style} className={`absolute flex -translate-y-1/2 flex-col ${align}`}>
          <span className="text-[13px] font-semibold leading-snug text-white">{p.name}</span>
          <span className={`mt-1 flex items-center gap-2 ${n.side === "L" ? "flex-row-reverse" : ""}`}>
            <span className="whitespace-nowrap text-[11px] font-medium uppercase tracking-wider text-signal">● {dates(n.id)}</span>
            <button
              type="button"
              onClick={(e) => onProject(n.id, e.currentTarget)}
              className="whitespace-nowrap rounded-full border border-signal/40 bg-signal/10 px-2.5 py-0.5 text-[11px] text-signal transition hover:bg-signal/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal"
            >
              {t.forest.viewProject}
            </button>
          </span>
        </div>
      );
    }
    const x = t.experience.items[n.id];
    return (
      <div key={n.id} data-card={n.id} style={style} className={`absolute flex -translate-y-1/2 flex-col ${align}`}>
        <span className={`text-[13px] font-semibold leading-snug ${n.minor ? "text-slate-300" : "text-white"}`}>{x.role}</span>
        <span className="text-[11px] leading-snug">
          <span className="text-neon/80">{x.org}</span>
          <span className="text-slate-500"> · {dates(n.id)}</span>
        </span>
        {n.leaf && (
          <button
            type="button"
            onClick={(e) => onProject(n.leaf!, e.currentTarget)}
            className="mt-1.5 max-w-full truncate rounded-full border border-signal/40 bg-signal/10 px-2.5 py-0.5 text-[11px] text-signal transition hover:bg-signal/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal"
          >
            🍃 {t.projects.items[n.leaf].name}
          </button>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Large screens: the growing tree */}
      <div ref={stageRef} className="hidden h-screen items-center justify-center lg:flex">
        <div className="relative w-[min(1240px,96vw)]" style={{ height: `calc(${STAGE_H})` }} dir="ltr">
          <svg
            viewBox="0 0 1000 800"
            className="absolute left-1/2 top-0 h-full -translate-x-1/2"
            style={{ width: `calc(${TREE_W})` }}
            aria-hidden
          >
            <defs>
              <filter id="leafGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="5" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <ellipse cx="500" cy="790" rx="330" ry="16" fill="#0f3a2c" opacity="0.6" />
            {ROOTS.map((d) => (
              <path key={d} className="tree-root" d={d} fill="none" stroke="#6b4a2f" strokeWidth="7" strokeLinecap="round" />
            ))}
            <path className="tree-trunk" d={TRUNK} fill="none" stroke="#6b4a2f" strokeWidth="24" strokeLinecap="round" />
            <path className="tree-trunk" d={TRUNK} fill="none" stroke="#8a6342" strokeWidth="7" strokeLinecap="round" opacity="0.7" />
            {NODES.map((n) => (
              <path
                key={n.id}
                data-branch={n.id}
                d={branchPath(n)}
                fill="none"
                stroke={n.kind === "project" ? "#7a5636" : "#6b4a2f"}
                strokeWidth={n.minor ? 5 : n.kind === "project" ? 6 : 10}
                strokeLinecap="round"
              />
            ))}
            {NODES.map((n, i) => {
              const tip = { x: n.endX, y: n.y - LIFT };
              const leaves = cluster(tip.x, tip.y, n.minor ? 6 : 11, n.minor ? 26 : 36, i * 31 + 5);
              const project = n.kind === "project" || n.leaf;
              return (
                <g key={n.id} data-leaves={n.id}>
                  {leaves.map((l, k) => (
                    <ellipse key={k} cx={l.x} cy={l.y} rx={12 * l.s} ry={5.5 * l.s} transform={`rotate(${l.rot} ${l.x} ${l.y})`} fill={LEAF_COLORS[l.c]} opacity="0.85" />
                  ))}
                  {project && <ellipse cx={tip.x} cy={tip.y - 4} rx="15" ry="7" transform={`rotate(-30 ${tip.x} ${tip.y - 4})`} fill="#fbbf24" filter="url(#leafGlow)" />}
                </g>
              );
            })}
            <g className="tree-crown">
              {CROWN.map((l, k) => (
                <ellipse key={k} cx={l.x} cy={l.y} rx={14 * l.s} ry={6.5 * l.s} transform={`rotate(${l.rot} ${l.x} ${l.y})`} fill={LEAF_COLORS[l.c]} opacity="0.85" />
              ))}
            </g>
          </svg>

          {NODES.map(card)}

          <div className="tree-roots-card absolute -translate-y-1/2 text-left" style={{ top: "94%", left: `calc(50% + 0.17 * ${TREE_W})`, width: "min(300px, 40%)" }}>
            <span className="text-[11px] uppercase tracking-wider text-slate-500">{t.forest.rootsLabel}</span>
            <span className="block text-[13px] font-semibold text-white">{t.forest.rootsText}</span>
          </div>
        </div>
      </div>

      {/* Smaller screens: the same growth story as a vertical stem */}
      <div className="px-6 lg:hidden">
      <ol className="relative mx-auto max-w-md space-y-6 border-s-4 border-[#6b4a2f] ps-8">
        <li className="relative">
          <span aria-hidden className="absolute -start-[2.65rem] top-1 h-4 w-4 rounded-full bg-[#6b4a2f]" />
          <p className="text-[11px] uppercase tracking-wider text-slate-500">{t.forest.rootsLabel}</p>
          <p className="font-semibold text-white">{t.forest.rootsText}</p>
        </li>
        {NODES.map((n) => {
          const project = n.kind === "project";
          return (
            <li key={n.id} className="relative">
              <span aria-hidden className={`absolute -start-[2.6rem] top-1 h-3.5 w-3.5 rounded-full ${project ? "bg-signal shadow-[0_0_12px_rgba(251,191,36,0.7)]" : "bg-green-500"}`} />
              <p className="font-semibold text-white">{project ? t.projects.items[n.id].name : t.experience.items[n.id].role}</p>
              {!project && <p className="text-sm text-neon/80">{t.experience.items[n.id].org}</p>}
              <p className="text-xs text-slate-500">{dates(n.id)}</p>
              {(project || n.leaf) && (
                <button
                  type="button"
                  onClick={(e) => onProject(project ? n.id : n.leaf!, e.currentTarget)}
                  className="mt-1.5 rounded-full border border-signal/40 bg-signal/10 px-2.5 py-0.5 text-xs text-signal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal"
                >
                  🍃 {project ? t.forest.viewProject : t.projects.items[n.leaf!].name}
                </button>
              )}
            </li>
          );
        })}
      </ol>
      </div>
    </>
  );
}
