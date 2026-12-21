/** Layered pine-forest skyline. Deterministic (seeded) so server and browser render the same shapes. */

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pines(seed: number, base: number, minH: number, maxH: number, gap: number): string {
  const r = rng(seed);
  let d = "";
  for (let x = -30; x < 1500; x += gap * (0.6 + r() * 0.8)) {
    const h = minH + r() * (maxH - minH);
    const w = h * (0.22 + r() * 0.08);
    // three stacked tiers make a pine
    for (let k = 0; k < 3; k++) {
      const top = base - h + (h * k) / 3.4;
      const bottom = base - (h * (2 - k)) / 4.2;
      const half = w * (0.55 + k * 0.25);
      d += `M${(x - half).toFixed(1)} ${bottom.toFixed(1)}L${x.toFixed(1)} ${top.toFixed(1)}L${(x + half).toFixed(1)} ${bottom.toFixed(1)}Z`;
    }
    d += `M${(x - 2).toFixed(1)} ${base}h4v-${(h / 4).toFixed(1)}h-4Z`;
  }
  return d;
}

const BACK = pines(7, 330, 70, 130, 38);
const MID = pines(21, 360, 90, 170, 52);
const FRONT = pines(42, 400, 120, 230, 70);

export default function ForestSilhouette({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1440 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className={className}>
      <path d={BACK} fill="#0f3a2c" opacity="0.55" />
      <rect x="0" y="328" width="1440" height="72" fill="#0f3a2c" opacity="0.55" />
      <path d={MID} fill="#0a2a20" />
      <rect x="0" y="358" width="1440" height="42" fill="#0a2a20" />
      <path d={FRONT} fill="#06140f" />
      <rect x="0" y="396" width="1440" height="4" fill="#06140f" />
    </svg>
  );
}
