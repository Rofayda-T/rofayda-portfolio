"use client";

import { content } from "@/lib/content";
import { useI18n } from "@/lib/i18n";
import { ExternalLink } from "./ui";

// Phase 3 will replace this with the live latest Medium post (RSS via a server route).
export default function Blog(_props: { initialId?: string | null }) {
  const { t } = useI18n();
  return (
    <div className="space-y-5">
      <p className="leading-relaxed text-slate-300">{t.blog.body}</p>
      <ExternalLink href={content.links.medium} className="font-medium">{t.blog.cta}</ExternalLink>
    </div>
  );
}
