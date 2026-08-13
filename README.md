# Nehaniel RCM

A revenue cycle management (eligibility, claims, ERA, CMS-1500) demo app.
Currently runs on mock data only — no real database or clearinghouse connected yet.

## Run it locally (to test before deploying)
1. Install Node.js (v18+) from nodejs.org if you don't have it
2. In this folder, run:
   ```
   npm install
   npm run dev
   ```
3. Open the URL it prints (usually http://localhost:5173)

## Deploy it for free to nehanielrcm.com

**Step 1 — Put the code on GitHub**
1. Create a free GitHub account if you don't have one (github.com)
2. Create a new repository, e.g. `nehaniel-rcm`
3. Upload this whole folder to it (GitHub's website lets you drag-and-drop files, or use `git push` if you're comfortable with git)

**Step 2 — Deploy with Vercel (free)**
1. Go to vercel.com, sign up with your GitHub account
2. Click "Add New Project", select your `nehaniel-rcm` repo
3. Vercel auto-detects it's a Vite app — just click Deploy
4. In a minute or two you'll get a live URL like `nehaniel-rcm.vercel.app`

**Step 3 — Point your domain at it**
1. In Vercel, go to your project → Settings → Domains → add `nehanielrcm.com`
2. Vercel will show you 1-2 DNS records to add
3. Log into wherever you bought nehanielrcm.com (GoDaddy, Namecheap, etc.), find DNS settings, add those records
4. Wait 10 minutes to a few hours for DNS to update — then nehanielrcm.com shows your app

Netlify works the same way if you'd rather use that instead of Vercel.

## What's still mock / not real yet
- Login accepts any email + password (no real accounts)
- All data resets on page refresh (no database)
- "Text patient", "Submit claim", clearinghouse — all placeholders

## Next real steps (in order)
1. Connect Supabase (free tier) for real login + saved data
2. Connect a clearinghouse (Office Ally is the cheapest to start) for real eligibility checks and claim submission
3. Connect Twilio/SendGrid for real patient texting/email
