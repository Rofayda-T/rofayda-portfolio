# Portfolio handoff: Rofayda Taha

Paste this file (or its contents) into the new chat, and attach the zip (without node_modules).

## Goal
Build a creative, interactive portfolio for Rofayda Taha (Software Engineering graduate, Istanbul).
Recruiters should be hooked in 30-60 seconds. Each section is separate; clicking a project shows a
short summary and a link to its GitHub repo.

## Chosen concept: Swarm Command Center (main idea) with layers
- Drones ARE the sections: About, Projects, Experience, Skills, Contact, Blog.
- Neural Network Explorer: glowing lines connect the drones and a central core. Clicking a node fires
  a signal that lights up / moves the drone and opens its panel.
- RL Arena: the signal is a small "agent" that learns its path (wanders at first, straighter and
  brighter on repeat trips). Visual effect only, not real training.
- Satellite Orbit at the top of the page (drones orbit a core with her name); scrolling descends
  into a Green AI forest.
- Her experience grows as a tree: trunk = degree (2022), branches = internships and Sanad,
  leaves = projects.
- Extras she approved: sky follows visitor's local time, live latest Medium post and GitHub repo
  stats, hidden easter egg, "Take control" mode (fly a drone with keyboard), "Recruiter mode"
  button (clean 30-second summary, no animation).
- Must-haves: real HTML content (not canvas text), mobile simplification, prefers-reduced-motion,
  keyboard navigation.

## Languages
English, Arabic (right-to-left layout) and Turkish, with a language switch button. English is the
source text; translate it to Arabic and Turkish.

## Tech
Next.js 14, TypeScript, Tailwind 3.4, Framer Motion, Canvas for sky/drones/lines, SVG for the tree,
GSAP ScrollTrigger for the scroll transition, deploy on Vercel.

## Status
- Phase 1 DONE (21 Dec 2026): builds cleanly with `npm run build`, tested in Chrome (desktop, mobile,
  Arabic RTL, Turkish, keyboard-only, prefers-reduced-motion).
  - Orbit hero: name in the core, six drone buttons orbiting, neural lines on canvas, starfield.
  - RL signal: clicking a drone sends an amber "agent" that wanders on the first trip and gets
    straighter/faster/brighter on repeat trips, then opens the section panel.
  - Section panels (About, Projects, Experience, Skills, Contact, Blog) as real HTML; projects expand to
    summary + highlights + tech + repo link. Deep links work (/#projects).
  - EN/AR/TR switcher with RTL, choice saved in localStorage. All text lives in content/content.json.
  - Mobile: drones become a 2x3 grid. Reduced motion: no orbit, no signal, panels open instantly.
  - Keyboard: Tab/arrow keys move between drones, Enter opens, Esc closes and returns focus.
- Step 1.5 + 2 + 3 + extras DONE (21 Dec 2026), tested desktop/mobile/AR/reduced motion:
  - Neural layer (lg screens): core -> 6 clickable hidden neurons -> 6 drones. RL agent is
    epsilon-greedy: episode 1 wanders through neurons, later episodes take the learned route;
    HUD shows "RL agent · episode N · reward". Tablets fall back to the wandering line.
  - Scroll descent (GSAP ScrollTrigger pin, md+): stars fade, sky turns to the visitor's local time
    (night/dawn/day/dusk; preview with ?sky=dawn), drones sink, pine-forest silhouette rises.
  - Forest section: heading + sky badge + fireflies (night/dusk); experience tree in SVG grown by
    scroll (lg+, pinned): trunk = degree, branches = roles by date, amber leaves = projects that
    open the Projects panel on that project. Below lg: vertical stem timeline.
  - Extras: mission stats under her name (64% / 96% / 3 languages); "Ground station" contact form
    (also inside the Contact panel) with drone take-off, /api/contact via Resend env vars, mailto
    fallback; live CO2-per-visit badge in the footer (SWD model, 0.36 g/MB).
- Waiting on Rofayda: GitHub repo URLs, AR/TR wording review, Arabic name spelling (رفيدة طه),
  optional Resend key for direct email delivery.
- Next (Step 4): live latest Medium post + GitHub repo stats, Recruiter mode, Take control mode,
  easter egg. Then Step 5 polish + launch (Lighthouse, OG image, domain, analytics, friend test).

## Files
- content/content.json: all text (EN source + AR + TR) and links. Edit this, not the components.
- components/SwarmHero.tsx: canvas, orbit, signal agent. components/SectionPanel.tsx: dialog.
- components/sections/*: one file per section. components/ExperienceTree.tsx: tree (NODES list).
- components/ForestSection.tsx, ContactForm.tsx, Co2Badge.tsx, app/api/contact/route.ts, lib/sky.ts.

## Fix from old portfolio (portfolio-9xsb.vercel.app)
- Footer says "(c) 2026 Barkin Kocatepe" and the Mail link is barkinkocatepe12@gmail.com (leftover
  template). Correct email: rofaydabadertaha@gmail.com.
- Footer tagline says "DevOps engineer"; remove it.
- Add the Drone Swarm project (64% faster victim localization, 96% detection) and the Sanad
  role; the old site lacks them. Old repo links pointed to the generic github.com.

## Links
- LinkedIn: https://www.linkedin.com/in/rofaydataha615/
- GitHub: https://github.com/Rofayda-T (projects not uploaded yet; she is adding them)
- Blog: https://medium.com/@rofaydabadertaha
- Email: rofaydabadertaha@gmail.com

## Read the CV (attached PDF) for exact project and experience details before writing content.
