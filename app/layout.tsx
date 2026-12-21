import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { LanguageProvider } from "@/lib/i18n";
import "./globals.css";

const description =
  "Rofayda Taha, Software Engineer (AI & reinforcement learning) in Istanbul. Drone swarm RL research, Laravel SaaS, full-stack projects.";

export const metadata: Metadata = {
  metadataBase: new URL("https://rofayda-portfolio.vercel.app"),
  title: "Rofayda Taha · Software Engineer",
  description,
  openGraph: { title: "Rofayda Taha · Software Engineer", description, images: ["/rofayda.png"], type: "website" },
  twitter: { card: "summary", title: "Rofayda Taha · Software Engineer", description },
};

export const viewport: Viewport = { themeColor: "#03060f", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap"
        />
      </head>
      <body className="bg-space-950 font-sans text-slate-200 antialiased">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
