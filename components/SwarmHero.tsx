"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCallback, useEffect, useRef, type KeyboardEvent } from "react";
import { SECTION_IDS, content, type SectionId } from "@/lib/content";
import { useI18n } from "@/lib/i18n";
import { usePrefersReducedMotion } from "@/lib/useReducedMotion";
import { SKY, mix, useSky } from "@/lib/sky";
import DroneIcon from "./DroneIcon";
import ForestSilhouette from "./ForestSilhouette";
import LanguageSwitcher from "./LanguageSwitcher";

type Pt = { x: number; y: number };

interface Signal {
  target: number;
  pts: Pt[]; // polyline: core edge -> neurons... -> drone
  cum: number[]; // cumulative length at each point
  neuronAt: (number | null)[]; // neuron index for each point (null = not a neuron)
  flashed: Set<number>;
  start: number;
  speed: number; // px per ms
  brightness: number; // 0..1, grows as the agent learns
  arrivedAt: number | null;
  episode: number | null; // null = manual fire through a neuron
  reward: number;
}

interface Props {
  activeId: SectionId | null;
  onOpen: (id: SectionId, trigger: HTMLElement) => void;
}

const N = SECTION_IDS.length; // drones = output layer
const H = N; // hidden neurons, one between each pair of drones
const ORBIT_SPEED = 0.000075; // radians per ms
const STAR_COUNT = 150;

const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

/** Fallback path (tablets): a single wandering line that straightens with practice. */
function wanderPath(from: Pt, to: Pt, wander: number): Pt[] {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const pts: Pt[] = [];
  let drift = 0;
  let vel = 0;
  for (let i = 0; i <= 36; i++) {
    const s = i / 36;
    vel = vel * 0.75 + (Math.random() - 0.5) * len * 0.09 * wander;
    drift += vel;
    const off = drift * Math.sin(Math.PI * s);
    pts.push({ x: from.x + dx * s + nx * off, y: from.y + dy * s + ny * off });
  }
  return pts;
}

export default function SwarmHero({ activeId, onOpen }: Props) {
  const { t } = useI18n();
  const reduced = usePrefersReducedMotion();
  const sky = useSky();

  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const groundRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLParagraphElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const droneRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const neuronRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const positions = useRef<Pt[]>(SECTION_IDS.map(() => ({ x: 0, y: 0 })));
  const neurons = useRef<Pt[]>(SECTION_IDS.map(() => ({ x: 0, y: 0 })));
  const neuronsOn = useRef(false);
  const core = useRef<Pt>({ x: 0, y: 0 });
  const coreHalf = useRef({ w: 120, h: 80 });
  const signal = useRef<Signal | null>(null);
  const visits = useRef<number[]>(SECTION_IDS.map(() => 0));
  const hovering = useRef(false);
  const orbitAngle = useRef(-Math.PI / 2);
  const bobClock = useRef(0);
  const descent = useRef(0);
  const desktop = useRef(true);
  const size = useRef({ w: 0, h: 0, dpr: 1 });
  const stars = useRef<{ x: number; y: number; r: number; p: number }[]>([]);

  // Latest props/state for the animation loop.
  const onOpenRef = useRef(onOpen);
  onOpenRef.current = onOpen;
  const activeRef = useRef(activeId);
  activeRef.current = activeId;
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;
  const tRef = useRef(t);
  tRef.current = t;
  const skyRef = useRef(sky);
  skyRef.current = sky;

  if (stars.current.length === 0 && typeof window !== "undefined") {
    stars.current = Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.3 + 0.3,
      p: Math.random() * Math.PI * 2,
    }));
  }

  /** Where a line from the core toward `p` leaves the core's text box, so lines never cross the name. */
  const edge = useCallback((p: Pt): Pt => {
    const c = core.current;
    const dx = p.x - c.x;
    const dy = p.y - c.y;
    const k = Math.min(coreHalf.current.w / Math.max(Math.abs(dx), 1e-6), coreHalf.current.h / Math.max(Math.abs(dy), 1e-6));
    return k >= 1 ? p : { x: c.x + dx * k, y: c.y + dy * k };
  }, []);

  const layout = useCallback(() => {
    const section = sectionRef.current;
    if (!section) return;
    const box = section.getBoundingClientRect();
    const coreBox = coreRef.current?.getBoundingClientRect();
    if (coreBox) {
      coreHalf.current = { w: coreBox.width / 2 + 14, h: coreBox.height / 2 + 14 };
      core.current = { x: coreBox.left - box.left + coreBox.width / 2, y: coreBox.top - box.top + coreBox.height / 2 };
    }

    if (desktop.current) {
      const { w, h } = size.current;
      const rx = Math.min(w * 0.38, 540);
      const ry = Math.min(h * 0.33, 320);
      const cx = w / 2;
      const cy = h / 2;
      droneRefs.current.forEach((el, i) => {
        const a = orbitAngle.current + (i * Math.PI * 2) / N;
        const bob = reducedRef.current ? 0 : Math.sin(bobClock.current / 900 + i) * 4;
        const p = { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry + bob };
        positions.current[i] = p;
        if (el) {
          el.style.left = `${p.x}px`;
          el.style.top = `${p.y}px`;
        }
      });

      // Hidden layer: a smaller ring between the core and the drones (large screens only).
      const rxH = Math.max(coreHalf.current.w + 40, rx * 0.6);
      const ryH = Math.max(coreHalf.current.h + 28, ry * 0.62);
      const on = w >= 1024 && rxH < rx - 90 && ryH < ry - 55;
      if (on !== neuronsOn.current) {
        neuronsOn.current = on;
        neuronRefs.current.forEach((el) => el && (el.style.display = on ? "block" : "none"));
      }
      if (on) {
        neuronRefs.current.forEach((el, i) => {
          const a = orbitAngle.current + ((i + 0.5) * Math.PI * 2) / H;
          const p = { x: cx + Math.cos(a) * rxH, y: cy + Math.sin(a) * ryH };
          neurons.current[i] = p;
          if (el) {
            el.style.left = `${p.x}px`;
            el.style.top = `${p.y}px`;
          }
        });
      }
    } else {
      if (neuronsOn.current) {
        neuronsOn.current = false;
        neuronRefs.current.forEach((el) => el && (el.style.display = "none"));
      }
      droneRefs.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        positions.current[i] = { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2 };
      });
    }
  }, []);

  const flash = (el: HTMLElement | null | undefined, ms: number) => {
    if (!el) return;
    el.dataset.hit = "true";
    window.setTimeout(() => (el.dataset.hit = "false"), ms);
  };

  const draw = useCallback(
    (now: number) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return;
      const { w, h, dpr } = size.current;
      const still = reducedRef.current;
      const p = descent.current;
      const palette = SKY[skyRef.current?.phase ?? "night"];
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Sky turns from space to the visitor's local sky as they descend.
      if (p > 0) {
        const g = ctx.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, mix("#070c1f", palette.top, p));
        g.addColorStop(1, mix("#03060f", palette.horizon, p));
        ctx.globalAlpha = Math.min(1, p * 1.3);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        ctx.globalAlpha = 1;
      }

      const starFade = 1 - p * (1 - palette.stars);
      for (const s of stars.current) {
        const a = (still ? 0.6 : 0.35 + 0.35 * Math.sin(now / 1400 + s.p)) * starFade;
        if (a <= 0.01) continue;
        ctx.fillStyle = `rgba(226, 232, 240, ${a})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      const lineFade = Math.max(0, 1 - p * 1.4);
      const drones = positions.current;
      const hidden = neurons.current;
      const pulse = (a: Pt, b: Pt, f: number) => {
        ctx.fillStyle = `rgba(94, 234, 212, ${0.7 * (1 - f) * lineFade})`;
        ctx.beginPath();
        ctx.arc(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f, 1.8, 0, Math.PI * 2);
        ctx.fill();
      };

      if (lineFade > 0) {
        ctx.lineWidth = 1;
        if (neuronsOn.current) {
          // input -> hidden
          for (let i = 0; i < H; i++) {
            const n = hidden[i];
            const o = edge(n);
            ctx.strokeStyle = `rgba(94, 234, 212, ${0.3 * lineFade})`;
            ctx.beginPath();
            ctx.moveTo(o.x, o.y);
            ctx.lineTo(n.x, n.y);
            ctx.stroke();
            // hidden -> every output (fully connected, faint), stronger to the two nearest drones
            for (let j = 0; j < N; j++) {
              const near = j === i || j === (i + 1) % N;
              ctx.strokeStyle = `rgba(94, 234, 212, ${(near ? 0.16 : 0.035) * lineFade})`;
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(drones[j].x, drones[j].y);
              ctx.stroke();
            }
            if (!still) {
              const f = (now * 0.00025 + i * 0.17) % 1;
              if (f < 0.5) pulse(o, n, f * 2);
              else pulse(n, drones[i], (f - 0.5) * 2);
            }
          }
        } else {
          for (let i = 0; i < N; i++) {
            const d = drones[i];
            const o = edge(d);
            const g = ctx.createLinearGradient(o.x, o.y, d.x, d.y);
            g.addColorStop(0, `rgba(94, 234, 212, ${0.35 * lineFade})`);
            g.addColorStop(1, `rgba(94, 234, 212, ${0.08 * lineFade})`);
            ctx.strokeStyle = g;
            ctx.beginPath();
            ctx.moveTo(o.x, o.y);
            ctx.lineTo(d.x, d.y);
            ctx.stroke();
            if (!still) pulse(o, d, (now * 0.00025 + i * 0.17) % 1);
          }
        }
        // drone ring
        ctx.strokeStyle = `rgba(94, 234, 212, ${0.07 * lineFade})`;
        for (let i = 0; i < N; i++) {
          const a = drones[i];
          const b = drones[(i + 1) % N];
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // The learning agent.
      const sig = signal.current;
      if (sig) {
        const total = sig.cum[sig.cum.length - 1];
        const travelled = Math.min(total, (now - sig.start) * sig.speed);
        const fade = sig.arrivedAt ? Math.max(0, 1 - (now - sig.arrivedAt) / 700) : 1;
        const alpha = (0.45 + 0.55 * sig.brightness) * fade;

        ctx.save();
        ctx.shadowColor = "rgba(251, 191, 36, 0.9)";
        ctx.shadowBlur = 10 + 14 * sig.brightness;
        ctx.strokeStyle = `rgba(251, 191, 36, ${alpha})`;
        ctx.lineWidth = 1.5 + 1.5 * sig.brightness;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(sig.pts[0].x, sig.pts[0].y);
        let head = sig.pts[0];
        for (let k = 1; k < sig.pts.length; k++) {
          if (sig.cum[k] <= travelled) {
            ctx.lineTo(sig.pts[k].x, sig.pts[k].y);
            head = sig.pts[k];
            const n = sig.neuronAt[k];
            if (n !== null && !sig.flashed.has(k)) {
              sig.flashed.add(k);
              flash(neuronRefs.current[n], 380);
            }
          } else {
            const seg = sig.cum[k] - sig.cum[k - 1] || 1;
            const f = (travelled - sig.cum[k - 1]) / seg;
            head = { x: sig.pts[k - 1].x + (sig.pts[k].x - sig.pts[k - 1].x) * f, y: sig.pts[k - 1].y + (sig.pts[k].y - sig.pts[k - 1].y) * f };
            ctx.lineTo(head.x, head.y);
            break;
          }
        }
        ctx.stroke();
        ctx.fillStyle = `rgba(255, 237, 180, ${fade})`;
        ctx.beginPath();
        ctx.arc(head.x, head.y, 3.5 + 2 * sig.brightness, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (travelled >= total && sig.arrivedAt === null) {
          sig.arrivedAt = now;
          const el = droneRefs.current[sig.target];
          if (sig.episode !== null && hudRef.current) {
            const tt = tRef.current.ui;
            const r = sig.reward;
            hudRef.current.textContent = `${tt.agent} · ${tt.episode} ${sig.episode} · ${tt.reward} ${r >= 0 ? "+" : ""}${r.toFixed(2)}`;
            hudRef.current.style.opacity = "1";
          }
          if (el) {
            flash(el, 900);
            onOpenRef.current(SECTION_IDS[sig.target], el);
          }
        }
        if (sig.arrivedAt !== null && fade <= 0) signal.current = null;
      }
    },
    [edge],
  );

  // Resize + animation loop.
  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const mq = window.matchMedia("(min-width: 768px)");

    const resize = () => {
      desktop.current = mq.matches;
      const r = section.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      size.current = { w: r.width, h: r.height, dpr };
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      canvas.style.width = `${r.width}px`;
      canvas.style.height = `${r.height}px`;
      if (!desktop.current) droneRefs.current.forEach((el) => el && (el.style.left = el.style.top = ""));
      layout();
      draw(performance.now());
    };

    const ro = new ResizeObserver(resize);
    ro.observe(section);
    mq.addEventListener("change", resize);
    resize();

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - last, 50);
      last = now;
      const paused = hovering.current || activeRef.current !== null || signal.current !== null;
      if (!reducedRef.current && desktop.current && !paused) {
        orbitAngle.current += dt * ORBIT_SPEED;
        bobClock.current += dt;
      }
      layout();
      draw(now);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mq.removeEventListener("change", resize);
    };
  }, [layout, draw]);

  // Scroll descent: pin the orbit, fade space into the local sky, drones fly down, the forest rises.
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "+=110%",
          pin: true,
          scrub: 0.6,
          onUpdate: (s) => (descent.current = s.progress),
        },
      });
      tl.fromTo(groundRef.current, { yPercent: 70 }, { yPercent: 0, ease: "none" }, 0)
        .to(coreRef.current, { y: () => -window.innerHeight * 0.22, opacity: 0, ease: "power1.in" }, 0)
        .to(navRef.current, { y: () => window.innerHeight * 0.32, scale: 0.6, opacity: 0, ease: "power1.in" }, 0.08)
        .to([hintRef.current, hudRef.current], { opacity: 0, duration: 0.2 }, 0);
      return () => {
        descent.current = 0;
      };
    });
    return () => mm.revert();
  }, []);

  const buildSignal = (target: number, pts: Pt[], neuronAt: (number | null)[], opts: Partial<Signal>): Signal => {
    const cum = [0];
    for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + dist(pts[k - 1], pts[k]));
    return {
      target,
      pts,
      cum,
      neuronAt,
      flashed: new Set(),
      start: performance.now(),
      speed: 1.2,
      brightness: 0,
      arrivedAt: null,
      episode: null,
      reward: 1,
      ...opts,
    };
  };

  const busy = () => signal.current !== null && signal.current.arrivedAt === null;

  /**
   * RL Arena: the agent hops through hidden neurons toward the target drone.
   * epsilon-greedy: early episodes explore (random hops, backtracking); later ones exploit the learned route.
   */
  const launch = (target: number) => {
    const el = droneRefs.current[target];
    if (!el) return;
    if (reducedRef.current) {
      onOpen(SECTION_IDS[target], el);
      return;
    }
    if (busy()) return;
    layout();
    const v = visits.current[target];
    visits.current[target] += 1;
    const drone = positions.current[target];

    if (!neuronsOn.current) {
      const wander = 1 / (1 + v * 0.9);
      const pts = wanderPath(edge(drone), drone, wander);
      signal.current = buildSignal(target, pts, pts.map(() => null), {
        speed: 0.7 + 0.9 * (1 - wander),
        brightness: 1 - wander,
        episode: v + 1,
        reward: 1 - 0.8 * wander,
      });
      return;
    }

    const hidden = neurons.current;
    const cost = (i: number) => dist(core.current, hidden[i]) + dist(hidden[i], drone);
    const prev = (target - 1 + H) % H;
    const best = cost(target) <= cost(prev) ? target : prev;
    const eps = 1 / (1 + v * 1.2);
    const towardBest = (i: number) => {
      const d = (best - i + H) % H;
      return d === 0 ? i : d <= H / 2 ? (i + 1) % H : (i - 1 + H) % H;
    };

    let cur = Math.random() < eps ? Math.floor(Math.random() * H) : best;
    const hops = [cur];
    while (cur !== best && hops.length < 5) {
      cur = Math.random() < eps ? (Math.random() < 0.5 ? (cur + 1) % H : (cur - 1 + H) % H) : towardBest(cur);
      hops.push(cur);
    }
    if (cur !== best) hops.push(best);

    const pts = [edge(hidden[hops[0]]), ...hops.map((i) => hidden[i]), drone];
    const neuronAt = [null, ...hops, null];
    const learned = 1 - eps;
    signal.current = buildSignal(target, pts, neuronAt, {
      speed: 1.1 + 1.1 * learned,
      brightness: learned,
      episode: v + 1,
      reward: Math.max(0.05, 1 - 0.2 * (hops.length - 1)),
    });
  };

  /** Clicking a neuron fires its signal straight to the drone it feeds. */
  const fireNeuron = (n: number) => {
    const el = droneRefs.current[n];
    if (!el) return;
    if (reducedRef.current) {
      onOpen(SECTION_IDS[n], el);
      return;
    }
    if (busy()) return;
    layout();
    const pts = [edge(neurons.current[n]), neurons.current[n], positions.current[n]];
    signal.current = buildSignal(n, pts, [null, n, null], { speed: 1.6, brightness: 0.8 });
  };

  const onDroneKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const rtl = document.documentElement.dir === "rtl";
    const nextKeys = rtl ? ["ArrowLeft", "ArrowDown"] : ["ArrowRight", "ArrowDown"];
    const prevKeys = rtl ? ["ArrowRight", "ArrowUp"] : ["ArrowLeft", "ArrowUp"];
    let j: number | null = null;
    if (nextKeys.includes(e.key)) j = (i + 1) % N;
    else if (prevKeys.includes(e.key)) j = (i - 1 + N) % N;
    else if (e.key === "Home") j = 0;
    else if (e.key === "End") j = N - 1;
    if (j !== null) {
      e.preventDefault();
      droneRefs.current[j]?.focus();
    }
  };

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative flex min-h-[100svh] flex-col overflow-hidden bg-[radial-gradient(ellipse_at_center,_#0d1a3a_0%,_#070c1f_45%,_#03060f_100%)] md:block md:h-[100svh] md:min-h-[640px]"
    >
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0" />

      {/* Forest treeline: peeks in at the bottom, rises to fill the view during the descent. */}
      <div ref={groundRef} aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-28 md:h-[42vh]">
        <ForestSilhouette className="h-full w-full" />
      </div>

      <header className="relative z-30 flex items-center justify-between gap-3 p-4 md:absolute md:inset-x-0 md:top-0 md:p-6">
        <span className="font-display text-sm font-semibold tracking-[0.3em] text-neon/80" aria-hidden>
          RT
        </span>
        <div className="flex items-center gap-2">
          <a
            href={content.links.cv}
            download
            className="rounded-full border border-slate-600/60 bg-space-900/60 px-3 py-1.5 text-xs text-slate-200 backdrop-blur transition hover:border-neon hover:text-neon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon"
          >
            {t.ui.downloadCv}
          </a>
          <LanguageSwitcher />
        </div>
      </header>

      {/* Core (input layer). Outer div centres it; inner div is what the descent animates. */}
      <div className="relative z-10 mx-auto mt-6 max-w-sm px-6 md:absolute md:left-1/2 md:top-1/2 md:mt-0 md:w-[400px] md:max-w-none md:-translate-x-1/2 md:-translate-y-1/2">
        <div ref={coreRef} className="relative flex flex-col items-center text-center">
          <div aria-hidden className="core-glow pointer-events-none absolute left-1/2 top-1/2 -z-10 h-72 w-72 rounded-full bg-[radial-gradient(circle,_rgba(94,234,212,0.28)_0%,_rgba(94,234,212,0.06)_45%,_transparent_70%)]" />
          <h1 className="font-display text-4xl font-bold tracking-tight text-white md:text-5xl">{t.hero.name}</h1>
          <p className="mt-3 text-sm font-medium text-neon">{t.hero.role}</p>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">{t.hero.tagline}</p>
        </div>
      </div>

      {/* Drones (output layer) + hidden neurons */}
      <nav
        ref={navRef}
        id="sections"
        aria-label={t.ui.sections}
        className="relative z-20 mx-auto mt-8 grid w-full max-w-md grid-cols-2 gap-3 px-4 sm:grid-cols-3 md:pointer-events-none md:absolute md:inset-0 md:mt-0 md:block md:max-w-none md:px-0"
        onPointerOver={() => (hovering.current = true)}
        onPointerOut={() => (hovering.current = false)}
      >
        {SECTION_IDS.map((id, i) => (
          <button
            key={`n-${id}`}
            ref={(el) => {
              neuronRefs.current[i] = el;
            }}
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            title={t.nav[id]}
            onClick={() => fireNeuron(i)}
            style={{ display: "none" }}
            className="neuron pointer-events-auto absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
          />
        ))}
        {SECTION_IDS.map((id, i) => (
          <button
            key={id}
            ref={(el) => {
              droneRefs.current[i] = el;
            }}
            type="button"
            className="drone group flex flex-col items-center gap-1 rounded-2xl border border-neon/25 bg-space-900/70 px-4 py-3 text-sm font-medium text-slate-100 shadow-[0_0_20px_rgba(94,234,212,0.08)] backdrop-blur transition-[border-color,box-shadow,color] hover:border-neon/70 hover:shadow-[0_0_24px_rgba(94,234,212,0.3)] focus-visible:border-neon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon md:pointer-events-auto md:absolute md:w-32 md:-translate-x-1/2 md:-translate-y-1/2"
            style={{
              left: `${50 + 38 * Math.cos(-Math.PI / 2 + (i * Math.PI * 2) / N)}%`,
              top: `${50 + 33 * Math.sin(-Math.PI / 2 + (i * Math.PI * 2) / N)}%`,
            }}
            aria-haspopup="dialog"
            aria-expanded={activeId === id}
            onClick={() => launch(i)}
            onKeyDown={(e) => onDroneKey(e, i)}
            onFocus={() => (hovering.current = true)}
            onBlur={() => (hovering.current = false)}
          >
            <DroneIcon className="h-10 w-10 text-neon transition-colors group-hover:text-white" />
            <span>{t.nav[id]}</span>
          </button>
        ))}
      </nav>

      {/* RL readout, filled in by the animation loop */}
      <p
        ref={hudRef}
        aria-hidden
        className="pointer-events-none absolute bottom-6 start-6 z-20 hidden rounded-full border border-signal/30 bg-space-900/70 px-3 py-1 font-mono text-[11px] text-signal opacity-0 backdrop-blur transition-opacity md:block"
      />

      <div ref={hintRef} className="relative z-20 mt-auto px-4 pb-6 pt-8 text-center text-xs text-slate-300 md:absolute md:inset-x-0 md:bottom-6 md:p-0">
        <p>{t.ui.hint}</p>
        <p className="mt-1 hidden items-center justify-center gap-1 text-slate-400 md:flex">
          {t.ui.scrollHint}
          <svg viewBox="0 0 24 24" className="scroll-cue h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M12 5v14M6 13l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </p>
      </div>
    </section>
  );
}
