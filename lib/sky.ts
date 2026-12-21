"use client";

import { useEffect, useState } from "react";

export type SkyPhase = "night" | "dawn" | "day" | "dusk";

/** Colours the sky fades to as the visitor descends from space (top -> horizon). */
export const SKY: Record<SkyPhase, { top: string; horizon: string; stars: number }> = {
  night: { top: "#050a1a", horizon: "#123a3f", stars: 0.75 },
  dawn: { top: "#1d2150", horizon: "#f4a073", stars: 0.15 },
  day: { top: "#1f5f8f", horizon: "#9fd8e6", stars: 0 },
  dusk: { top: "#2b1a4a", horizon: "#f27a55", stars: 0.3 },
};

export function phaseForHour(h: number): SkyPhase {
  if (h >= 5 && h < 8) return "dawn";
  if (h >= 8 && h < 17) return "day";
  if (h >= 17 && h < 20) return "dusk";
  return "night";
}

/** The visitor's local time of day. `null` until mounted (server render has no clock of the visitor). */
export function useSky(): { phase: SkyPhase; time: string } | null {
  const [sky, setSky] = useState<{ phase: SkyPhase; time: string } | null>(null);
  useEffect(() => {
    const update = () => {
      const now = new Date();
      // ?sky=dawn|day|dusk|night lets you preview every phase.
      const forced = new URLSearchParams(window.location.search).get("sky") as SkyPhase | null;
      const phase = forced && forced in SKY ? forced : phaseForHour(now.getHours());
      const time = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      setSky({ phase, time });
    };
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, []);
  return sky;
}

export function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function mix(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  return `rgb(${Math.round(r1 + (r2 - r1) * t)}, ${Math.round(g1 + (g2 - g1) * t)}, ${Math.round(b1 + (b2 - b1) * t)})`;
}
