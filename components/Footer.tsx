"use client";

import { content } from "@/lib/content";
import { useI18n } from "@/lib/i18n";
import Co2Badge from "./Co2Badge";

export default function Footer() {
  const { t } = useI18n();
  const { links } = content;
  const items = [
    { href: `mailto:${links.email}`, label: t.contact.email },
    { href: links.linkedin, label: "LinkedIn" },
    { href: links.github, label: "GitHub" },
    { href: links.medium, label: "Medium" },
  ];
  return (
    <footer className="border-t border-green-950 bg-[#050f0b] px-6 py-8 text-sm text-slate-400">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 md:flex-row">
        <Co2Badge />
        <p>
          © <span suppressHydrationWarning>{new Date().getFullYear()}</span> {t.hero.name}
        </p>
        <ul className="flex flex-wrap items-center gap-5">
          {items.map((i) => (
            <li key={i.label}>
              <a
                href={i.href}
                {...(i.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="transition hover:text-neon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon"
              >
                {i.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
