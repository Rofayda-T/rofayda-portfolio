"use client";

import { useId, useState, type FormEvent } from "react";
import { content } from "@/lib/content";
import { useI18n } from "@/lib/i18n";
import DroneIcon from "./DroneIcon";

type Status = "idle" | "sending" | "sent" | "fallback" | "error";

/** Contact form: a drone "carries" the message. Without email keys configured, it falls back to the visitor's mail app. */
export default function ContactForm() {
  const { t } = useI18n();
  const f = t.contactForm;
  const uid = useId();
  const [status, setStatus] = useState<Status>("idle");

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setStatus("sending");
    const started = Date.now();
    let next: Status = "error";
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (res.ok) next = "sent";
      else if (res.status === 501) {
        const subject = encodeURIComponent(`Portfolio message from ${data.name}`);
        const body = encodeURIComponent(`${data.message}\n\n${data.name} <${data.email}>`);
        window.location.href = `mailto:${content.links.email}?subject=${subject}&body=${body}`;
        next = "fallback";
      }
    } catch {}
    // Let the drone finish its take-off before showing the result.
    await new Promise((r) => setTimeout(r, Math.max(0, 1100 - (Date.now() - started))));
    setStatus(next);
    if (next === "sent" || next === "fallback") form.reset();
  };

  const field =
    "mt-1 w-full rounded-xl border border-slate-700 bg-space-950/70 px-3 py-2 text-sm text-white placeholder-slate-600 focus:border-neon focus:outline-none focus:ring-1 focus:ring-neon";

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-xs text-slate-400" htmlFor={`${uid}-name`}>
          {f.name}
          <input id={`${uid}-name`} name="name" required maxLength={100} autoComplete="name" className={field} />
        </label>
        <label className="block text-xs text-slate-400" htmlFor={`${uid}-email`}>
          {f.email}
          <input id={`${uid}-email`} name="email" type="email" required maxLength={200} autoComplete="email" dir="ltr" className={field} />
        </label>
      </div>
      <label className="block text-xs text-slate-400" htmlFor={`${uid}-message`}>
        {f.message}
        <textarea id={`${uid}-message`} name="message" required minLength={2} maxLength={5000} rows={4} className={field} />
      </label>
      {/* Honeypot for bots: hidden from people and screen readers */}
      <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={status === "sending"}
          className="relative inline-flex items-center gap-2 rounded-full bg-neon px-5 py-2 text-sm font-semibold text-space-950 transition hover:bg-white disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <DroneIcon className={`h-5 w-5 ${status === "sending" ? "drone-launch" : ""}`} />
          {status === "sending" ? f.sending : f.send}
        </button>
        <p role="status" aria-live="polite" className={`text-sm ${status === "error" ? "text-red-300" : "text-neon"}`}>
          {status === "sent" && f.sent}
          {status === "fallback" && f.fallback}
          {status === "error" && f.error}
        </p>
      </div>
    </form>
  );
}
