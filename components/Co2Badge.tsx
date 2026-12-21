"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";

/**
 * Estimates this visit's footprint from the bytes the browser actually downloaded.
 * Sustainable Web Design model (v3): 0.81 kWh per GB x 442 g CO2e per kWh ≈ 0.36 g per MB.
 */
const G_PER_BYTE = (0.81 * 442) / 1e9;

export default function Co2Badge() {
  const { t } = useI18n();
  const [bytes, setBytes] = useState<number | null>(null);

  useEffect(() => {
    const measure = () => {
      const entries = [
        ...performance.getEntriesByType("navigation"),
        ...performance.getEntriesByType("resource"),
      ] as PerformanceResourceTiming[];
      setBytes(entries.reduce((sum, e) => sum + (e.transferSize || 0), 0));
    };
    const id = window.setTimeout(measure, 2500);
    return () => window.clearTimeout(id);
  }, []);

  if (bytes === null) return null;
  const grams = Math.max(bytes * G_PER_BYTE, 0.01).toFixed(2);
  const mb = (bytes / 1e6).toFixed(2);
  return (
    <p className="inline-flex items-center gap-2 rounded-full border border-green-500/30 bg-green-500/10 px-3 py-1 text-xs text-green-300" title={t.co2.detail.replace("{mb}", mb)}>
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden>
        <path d="M5 21c0-9 6-15 16-16-1 10-7 16-16 16zm0 0c2-4 5-7 9-9" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      </svg>
      <span>{t.co2.badge.replace("{g}", grams)}</span>
      <span className="sr-only">. {t.co2.detail.replace("{mb}", mb)}</span>
    </p>
  );
}
