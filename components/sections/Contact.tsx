"use client";

import { content } from "@/lib/content";
import { useI18n } from "@/lib/i18n";
import { ExternalLink } from "./ui";
import ContactForm from "../ContactForm";

export default function Contact(_props: { initialId?: string | null }) {
  const { t } = useI18n();
  const { links } = content;
  return (
    <div className="space-y-6">
      <p className="leading-relaxed text-slate-300">{t.contact.body}</p>
      <a
        href={`mailto:${links.email}`}
        className="block rounded-2xl border border-neon/40 bg-neon/10 p-4 transition hover:bg-neon/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon"
      >
        <span className="block text-xs uppercase tracking-wider text-slate-400">{t.contact.email}</span>
        <span dir="ltr" className="mt-1 block break-all font-display text-lg text-white">{links.email}</span>
      </a>
      <ul className="space-y-2">
        <li><ExternalLink href={links.linkedin}>{t.contact.linkedin}</ExternalLink></li>
        <li><ExternalLink href={links.github}>{t.contact.github}</ExternalLink></li>
        <li><ExternalLink href={links.medium}>{t.contact.medium}</ExternalLink></li>
        <li>
          <a href={links.cv} download className="inline-flex text-neon underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon">
            {t.ui.downloadCv} (PDF)
          </a>
        </li>
      </ul>
      <div className="border-t border-slate-800 pt-6">
        <h3 className="mb-1 font-display text-lg font-semibold text-white">{t.contactForm.title}</h3>
        <p className="mb-4 text-sm text-slate-400">{t.contactForm.intro}</p>
        <ContactForm />
      </div>
    </div>
  );
}
