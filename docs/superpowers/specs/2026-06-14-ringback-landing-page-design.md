# Ringback — Landing Page & Waitlist Design Spec

**Date:** 2026-06-14  
**Status:** Approved  
**Project:** `missed-call-textback`

---

## Overview

Ringback is a Missed-Call Text-Back + AI Appointment Booking Automation SaaS targeting local service businesses (plumbers, HVAC technicians, electricians, contractors). The product automatically sends an SMS to anyone who calls and doesn't get an answer, then uses AI to handle the reply conversation and book an appointment — without the business owner doing anything.

This spec covers the MVP waitlist landing page: a single-page Next.js site that explains the product and collects early-access signups (email + phone).

---

## Target Customer

Local service businesses:
- Plumbers, HVAC, electricians, roofers, contractors
- High missed-call cost (average job value $800+)
- On the job all day, frequently unavailable to answer calls
- Not tech-savvy; need a product that "just works"

---

## Branding

| Attribute | Value |
|---|---|
| Company name | Ringback |
| Tagline | "Miss the call. Book the job anyway." |
| Primary color | Sky blue `#0ea5e9` (Tailwind `sky-500`) |
| Dark accent | Navy `#0c4a6e` (headings, footer bg) |
| Hero background | Light blue `#f0f9ff` |
| Section alternation | White / `#f8fafc` |
| Font | Inter via `next/font/google` |

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14 (App Router), TypeScript |
| Styling | Tailwind CSS |
| Waitlist storage | `waitlist.json` in project root (atomic write) |
| Deployment | Vercel free tier |

---

## Project Structure

```
missed-call-textback/
├── app/
│   ├── page.tsx                  # Single landing page, composes all sections
│   ├── layout.tsx                # Root layout: metadata, Inter font, globals
│   ├── globals.css               # Tailwind base + CSS custom properties
│   └── api/
│       └── waitlist/
│           └── route.ts          # POST /api/waitlist handler
├── components/
│   ├── Hero.tsx                  # Hero section with inline WaitlistForm
│   ├── Problem.tsx               # Problem stats section
│   ├── HowItWorks.tsx            # 3-step explainer
│   ├── SocialProof.tsx           # Testimonial cards
│   ├── FooterCta.tsx             # Dark footer with second WaitlistForm
│   └── WaitlistForm.tsx          # Reusable email + phone form component
├── waitlist.json                 # { "signups": [{email, phone, createdAt}] }
├── .gitignore                    # Excludes waitlist.json from version control
├── tailwind.config.ts
└── next.config.ts
```

---

## Page Sections (top to bottom)

### 1. Nav
- Logo: "Ringback" in sky blue, bold
- Right: "Join Waitlist" button (scrolls to footer CTA)
- Sticky, white background, subtle bottom border

### 2. Hero
- Badge: "AI-Powered Missed Call Recovery" (pill, sky blue)
- Headline: **"Miss the call. Book the job anyway."**
- Subheadline: "Ringback automatically texts back every missed call within seconds — then uses AI to schedule the appointment while you're on the job."
- Inline waitlist form: email input + phone input + "Get Early Access" button
- Micro-copy below form: "Free during beta · No credit card required"
- Background: `#f0f9ff`

### 3. Problem
- Section headline: "Every missed call is a missed job."
- Sub-copy: "62% of callers won't leave a voicemail. They call your competitor instead."
- Three stat cards (red background):
  - **62%** — of missed callers never call back
  - **$800+** — avg value of a lost service job
  - **5 min** — is all it takes to lose them to a competitor

### 4. How It Works
- Section headline: "How Ringback works"
- Sub-copy: "Set it up once. It runs while you work."
- Three numbered steps:
  1. **Call missed** — You're on a job or can't pick up. A call comes in.
  2. **Auto text fires** — Ringback texts them within seconds: "Hey, sorry we missed you — want to book a time?"
  3. **AI books the job** — Our AI handles the back-and-forth and locks in an appointment — no action needed from you.

### 5. Social Proof
- Section headline: "Early users are already winning"
- Two testimonial cards (sky blue tinted background):
  - "Booked 3 jobs last week I would've lost. Pays for itself." — Mike T., HVAC contractor ★★★★★
  - "I set it up in 10 minutes. Now it just runs. Customers love the fast response." — Sarah K., electrician ★★★★★
- Note: placeholder testimonials at launch; replace with real ones as beta users come in

### 6. Footer CTA
- Background: `#0c4a6e` (dark navy)
- Headline: "Start recovering missed calls today."
- Sub-copy: "Join the waitlist. Free during beta."
- Second instance of WaitlistForm
- Copyright: "© 2026 Ringback · No spam, ever."

---

## WaitlistForm Component

Reusable, used in Hero and FooterCta.

**Fields:**
- Email (type="email", required, placeholder "Email address")
- Phone (type="tel", required, placeholder "Phone number")
- Submit button ("Get Early Access" in Hero, "Join Waitlist" in footer)

**Validation (client-side):**
- Email: standard HTML5 pattern + non-empty check
- Phone: must match `/^\+?[\d\s\-().]{7,15}$/` before submission

**States:**
- Default: form visible
- Loading: button shows spinner, inputs disabled
- Success: form hidden, replaced with "You're on the list! We'll text you when we launch. 🎉"
- Error: inline message below form ("Something went wrong — try again")

---

## API: POST /api/waitlist

**Request body:**
```json
{ "email": "user@example.com", "phone": "+15551234567" }
```

**Server-side validation:**
- Email: must pass regex `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`
- Phone: must pass regex `/^\+?[\d\s\-().]{7,15}$/`
- Both fields required; returns 400 with `{ error: "..." }` if invalid

**Rate limiting:**
- In-memory `Map<string, number>` keyed by IP (`x-forwarded-for` header, fallback to `'unknown'`)
- Max 1 submission per IP per hour
- Returns 429 with `{ error: "Too many requests" }` if exceeded

**Storage:**
- File path: `process.env.NODE_ENV === 'production' ? '/tmp/waitlist.json' : path.join(process.cwd(), 'waitlist.json')`
- Vercel's project root is read-only in serverless functions; `/tmp` is the only writable path in production
- Reads file (defaults to `{ "signups": [] }` if missing)
- Appends `{ email, phone, createdAt: ISO timestamp }`
- Writes atomically: write to `<dir>/waitlist.tmp.json`, then `fs.renameSync` to `<dir>/waitlist.json`
- Returns 200 `{ success: true }` on success

**Error responses:**
- 400: validation failure (message included)
- 429: rate limited
- 500: file write failure

---

## Deployment

1. `cd missed-call-textback && npx create-next-app@latest . --typescript --tailwind --app --no-src-dir --no-import-alias`
2. Build all components and API route
3. Add `waitlist.json` to `.gitignore`
4. `vercel --prod` — zero-config Vercel deployment
5. Custom domain: `ringback.io` (or placeholder until purchased)

**Note:** In production (Vercel), the API writes to `/tmp/waitlist.json` — the only writable path in serverless functions. `/tmp` is ephemeral: data may be lost between cold starts. For a waitlist with low submission volume this is acceptable. When ready to productionize, migrate to Vercel KV, Supabase, or PlanetScale and swap the storage layer in `route.ts`.

---

## Out of Scope (this spec)

- Admin dashboard to view signups (read `waitlist.json` directly for now)
- Email confirmation to signups
- Analytics / tracking scripts
- Pricing page
- Blog or content marketing
- Actual product backend (this is the waitlist page only)
