import type { ReactNode } from "react";

export function Chip({ children }: { children: ReactNode }) {
  return (
    <span dir="ltr" className="rounded-full border border-neon/25 bg-neon/5 px-2.5 py-0.5 text-xs text-neon/90">
      {children}
    </span>
  );
}

export function ExternalLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`inline-flex items-center gap-1.5 text-neon underline-offset-4 transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon ${className}`}
    >
      {children}
      {external && (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M7 17L17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </a>
  );
}
