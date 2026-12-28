# Rofayda Taha · Portfolio

Swarm Command Center portfolio. Next.js 14, TypeScript, Tailwind 3.4, Framer Motion, Canvas.

## Run it
```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build check
```

## Edit content
All text and links are in `content/content.json` (English, Arabic, Turkish).
To add a GitHub repo, put its URL in the project's `"repo"` field; empty means "Repository coming soon".

## Deploy
Push to GitHub, then import the repo on vercel.com (framework: Next.js, no settings needed).

## Contact form (optional email delivery)
Out of the box, "Launch message" opens the visitor's email app with the message filled in.
To have messages emailed to you directly instead:
1. Create a free account at resend.com and make an API key.
2. In Vercel: Project → Settings → Environment Variables, add
   `RESEND_API_KEY` = your key and `CONTACT_TO_EMAIL` = rofaydabadertaha@gmail.com
3. Redeploy. (Locally: put the same two lines in a file named `.env.local`.)

## Preview the sky
The sky follows the visitor's local time. To preview other times, add `?sky=dawn`, `?sky=day`,
`?sky=dusk` or `?sky=night` to the address, e.g. [http://localhost:3000/?sky=dawn](https://rofayda-portfolio.vercel.app/)

## Where things live
- `components/SwarmHero.tsx`: orbit, neural layer, RL agent, scroll descent
- `components/ExperienceTree.tsx`: the tree (branch positions are in the `NODES` list at the top)
- `components/ForestSection.tsx`: forest heading, sky badge, ground station
- `lib/sky.ts`: sky colours per time of day
