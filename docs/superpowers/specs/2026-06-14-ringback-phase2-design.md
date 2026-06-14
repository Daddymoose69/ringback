# Ringback Phase 2 — Full Marketing Website Design Spec

**Date:** 2026-06-14  
**Status:** Approved

---

## Goal

Expand the existing single-page waitlist landing page into a full marketing website with five additional pages, Framer Motion animations, Supabase-backed waitlist storage, Resend email confirmation, and a password-protected admin panel — all on the free tier.

---

## Decisions Made

| Topic | Choice |
|-------|--------|
| Database | Supabase (PostgreSQL, free tier) — replaces ephemeral JSON file |
| Email | Resend (free tier, 3,000/mo) — confirmation on waitlist signup |
| Animations | Framer Motion — slide-up on scroll, staggered card entrances, count-up stats |
| Navigation | Features dropdown (How It Works + FAQ), mobile hamburger |
| Pricing | $79/mo single Pro Plan, 14 features, 30-day money-back |
| Admin auth | HTTP Basic Auth via Next.js middleware + `ADMIN_PASSWORD` env var |
| Custom domain | Deferred — using ringback.vercel.app for now |

---

## Architecture

```
app/
  page.tsx                    # existing homepage (update imports for animated components)
  layout.tsx                  # existing root layout
  globals.css                 # existing Tailwind v4 CSS
  pricing/page.tsx            # new
  how-it-works/page.tsx       # new
  faq/page.tsx                # new
  about/page.tsx              # new
  contact/page.tsx            # new
  admin/page.tsx              # new (server component, reads Supabase)
  api/
    waitlist/route.ts         # existing (update to write to Supabase)
    admin/
      export/route.ts         # new — CSV download

components/
  Nav.tsx                     # update: Features dropdown + mobile hamburger
  WaitlistForm.tsx            # existing (no changes)
  Hero.tsx                    # existing (no changes)
  AnimatedSection.tsx         # new — scroll-triggered slide-up wrapper
  CountUp.tsx                 # new — animated stat counter
  FaqAccordion.tsx            # new — accordion component for FAQ page

lib/
  supabase.ts                 # new — Supabase server client
  resend.ts                   # new — Resend email sender

middleware.ts                 # new — HTTP Basic Auth for /admin routes
```

---

## Database Schema

**Supabase table: `waitlist_signups`**

```sql
create table waitlist_signups (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  email       text not null unique,
  phone       text not null,
  ip_hash     text,
  created_at  timestamptz not null default now()
);

create index on waitlist_signups (created_at desc);
```

The `ip_hash` column stores a SHA-256 hash of the submitter's IP address for rate limiting. Raw IPs are never stored.

Row Level Security: disabled (service role key used server-side only; table is not exposed to the client).

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `SUPABASE_URL` | Yes | From Supabase project Settings → API |
| `SUPABASE_SERVICE_KEY` | Yes | Service role key (never exposed to client) |
| `RESEND_API_KEY` | No | From resend.com — email skipped if absent |
| `FROM_EMAIL` | No | Sender address, e.g. `hello@ringback.io`. Falls back to `onboarding@resend.dev` |
| `ADMIN_PASSWORD` | Yes | Plaintext password for /admin HTTP Basic Auth |
| `NEXT_PUBLIC_FORMSPREE_ENDPOINT` | No | Formspree form ID (e.g. `xpwzgkqr`) for contact page — omit to disable contact form |

All added to Vercel dashboard → Project → Settings → Environment Variables.

---

## New Pages

### `/pricing`

- Hero: "Simple pricing. No surprises." with sky-blue gradient header
- Single Pro Plan card at $79/mo with "MOST POPULAR" badge
- 14 features in 2-column grid (see feature list below)
- Guarantee bar: "30-day money-back guarantee · No credit card to join waitlist · Lock in beta pricing forever"
- Comparison section: Hiring receptionist ($3,000–$4,500/mo) vs Missing 1 job/week ($3,200+/mo) vs Ringback ($79/mo)
- CTA: "Join the Waitlist — Free Beta Access" button (scrolls to or links to waitlist form)

**14 features:**
1. Text-back in under 5 seconds
2. AI books appointments 24/7
3. Unlimited text messages
4. Google Calendar integration
5. Custom greeting messages
6. Smart follow-up sequences
7. Lead qualification AI
8. Real-time job notifications
9. Analytics dashboard
10. Custom business hours
11. Multi-timezone support
12. Priority support
13. Call transcript summaries
14. Spam call filtering

### `/how-it-works`

3-step flow, each with icon + title + 2-3 sentence explanation:

1. **Miss the call** — A customer calls while you're on a job. Your phone rings and goes to voicemail. You miss it.
2. **Ringback texts back in 5 seconds** — Ringback automatically sends a friendly text: "Hey, sorry I missed you! How can I help?" The customer replies like they'd text anyone.
3. **AI qualifies the lead and books the job** — Ringback's AI asks the right questions (what's the issue? when are you free?), checks your Google Calendar, and books the appointment — all without you lifting a finger.

Each step includes a simple phone mockup illustration (SVG or static image).

Then: a short FAQ teaser (3 common questions) linking to the full FAQ, and a bottom CTA.

### `/faq`

Accordion with 10 questions:

1. Do I need to change my phone number? — No. Ringback works with your existing number.
2. What if a customer texts back at 2am? — Ringback handles it. You set your business hours; outside them, AI collects info and schedules a callback.
3. How does the AI actually book appointments? — It connects to your Google Calendar, finds open slots, and proposes times to the customer via text.
4. Does it work with any phone carrier? — Yes. Ringback works regardless of your carrier.
5. What happens when I answer the call? — Nothing — Ringback only activates on missed calls.
6. Can I customize the messages the AI sends? — Yes. You can set a custom greeting and tone in your dashboard.
7. Is there a limit to how many texts it can send? — No. Unlimited messages on the Pro Plan.
8. What if a customer calls from a landline? — Ringback detects this and sends an email instead if you've captured their email previously; otherwise it logs the missed call.
9. Can I cancel anytime? — Yes. No contracts. Cancel from your dashboard and you won't be charged again.
10. What does "beta pricing" mean? — Early waitlist members lock in $79/mo forever, even when the price increases at public launch.

### `/about`

Sections:
- Brief founder note: solo founder, building for local tradespeople who are too busy working jobs to answer calls
- Mission: "Every missed call is a missed job. We're here to fix that."
- How Ringback is different: built specifically for plumbers, electricians, HVAC techs — not generic chatbot software
- Social proof placeholder: "Join 100+ contractors on the waitlist" (update as signups grow)
- Bottom CTA: waitlist form

### `/contact`

- Simple form: Name, Email, Message
- Submits to Formspree (free, no backend required)
- User creates a free Formspree account at formspree.io, creates a form, and copies the endpoint ID (e.g. `xpwzgkqr`) into the `NEXT_PUBLIC_FORMSPREE_ENDPOINT` env var
- Form action: `https://formspree.io/f/${process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT}`
- Responses land in the user's email inbox
- No server-side handler needed for this page

---

## Navigation Updates

### Desktop nav structure

```
Ringback    Features▾    Pricing    About    Contact    [Start Free Trial]
                │
                ├── How It Works
                └── FAQ
```

- "Features" is a dropdown toggle; clicking it shows a small panel with "How It Works" and "FAQ" links
- "Pricing" is highlighted in sky-blue when on the pricing page (active link styling)
- "Start Free Trial" button → `/pricing#waitlist`

### Mobile nav

- Hamburger icon (☰) replaces the link row on screens < 768px
- Tapping hamburger slides in a full-width overlay menu with all links listed vertically
- Features sub-links are indented under "Features" header (always visible, no nested toggle on mobile)
- Tapping any link or the X button closes the overlay

### Implementation

`Nav.tsx` becomes a client component (`'use client'`) to manage dropdown open/close state with `useState`. No external library needed.

---

## Animations (Framer Motion)

### Scroll-triggered slide-up — `AnimatedSection.tsx`

Wraps any section. On enter viewport: fades in + slides up 24px over 0.5s.

```tsx
'use client'
import { motion, useInView } from 'framer-motion'
import { useRef } from 'react'

export default function AnimatedSection({ children, delay = 0 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}
```

Usage: wrap each page section in `<AnimatedSection delay={0.1}>`.

### Count-up stats — `CountUp.tsx`

Animates a number from 0 to target when it enters the viewport. Used on homepage for "62% of missed calls never call back", "$800+ average job value", "5 min avg response time".

```tsx
'use client'
import { useInView, useMotionValue, animate } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

export default function CountUp({ to, suffix = '' }: { to: number; suffix?: string }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const count = useMotionValue(0)
  const [display, setDisplay] = useState('0')

  useEffect(() => {
    if (!inView) return
    const controls = animate(count, to, {
      duration: 1.5,
      ease: 'easeOut',
      onUpdate: (v) => setDisplay(Math.round(v).toString()),
    })
    return controls.stop
  }, [inView, to, count])

  return <span ref={ref}>{display}{suffix}</span>
}
```

### Staggered card entrances

On pages with card grids (pricing features, FAQ items, How It Works steps): each card gets `AnimatedSection` with incrementing `delay` (0, 0.1, 0.2…).

### No animation for users who prefer reduced motion

All animations respect `prefers-reduced-motion` via Framer Motion's built-in `useReducedMotion()` hook — when active, `initial` and `animate` are both set to `{}` (instant render, no movement).

---

## Email Confirmation Flow

### Trigger

Fires after a successful Supabase insert in `POST /api/waitlist`.

### Resend integration — `lib/resend.ts`

```ts
import { Resend } from 'resend'

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null

export async function sendWaitlistConfirmation(name: string, email: string, phone: string) {
  if (!resend) return  // skip in local dev / if key not set
  await resend.emails.send({
    from: process.env.FROM_EMAIL ?? 'onboarding@resend.dev',
    to: email,
    subject: "You're on the Ringback waitlist 🎉",
    html: waitlistEmailHtml(name, phone),
  })
}
```

Email send failure is caught and logged but does NOT cause the API route to return an error — the signup is already saved; a failed email is not a failed signup.

### Email content

- Greeting: "Hey [Name], you're in."
- What happens next: will text them at [phone] when beta opens; $79/mo locked in; no credit card until ready
- Referral nudge: "Know another contractor? Send them to ringback.vercel.app"
- Unsubscribe link (static — just a mailto for now)

---

## Admin Panel (`/admin`)

### Auth — `middleware.ts`

```ts
import { NextRequest, NextResponse } from 'next/server'

export function middleware(req: NextRequest) {
  const auth = req.headers.get('authorization') ?? ''
  const [, encoded] = auth.split(' ')
  const [, pass] = atob(encoded ?? '').split(':')
  if (pass !== process.env.ADMIN_PASSWORD) {
    return new NextResponse('Unauthorized', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="Ringback Admin"' },
    })
  }
}

export const config = { matcher: ['/admin', '/admin/:path*', '/api/admin/:path*'] }
```

### Page — `app/admin/page.tsx`

Server component. On each request:
1. Queries Supabase for all rows, ordered `created_at desc`
2. Computes stats: total count, signups in last 7 days, signups today
3. Renders a table (Name, Email, Phone, Signed up)
4. "Download CSV" button links to `/api/admin/export`

### CSV export — `app/api/admin/export/route.ts`

Queries all rows from Supabase, serializes to CSV string, returns with headers:
```
Content-Type: text/csv
Content-Disposition: attachment; filename="ringback-waitlist-{YYYY-MM-DD}.csv"  (date computed at request time)
```

Columns: Name, Email, Phone, Signed Up (ISO timestamp).

---

## Migration from JSON File

The existing `POST /api/waitlist` route writes to a JSON file. Phase 2 replaces this with Supabase. Migration steps:

1. Create Supabase table (SQL above)
2. Add env vars to Vercel
3. Rewrite `app/api/waitlist/route.ts` to use `lib/supabase.ts` instead of `fs`
4. Delete the `waitlist.json` and `/tmp/waitlist.json` references

No data migration needed — the waitlist is a beta waitlist with no real users yet (or the handful of entries can be manually re-entered if needed).

---

## Testing

- All new API routes (waitlist update, CSV export) have Jest unit tests
- New components (AnimatedSection, CountUp, FaqAccordion, Nav dropdown) have RTL tests
- Admin middleware tested for correct 401 response when password is missing/wrong
- Existing 13 tests continue to pass

---

## Out of Scope for Phase 2

- Custom domain (ringback.io) — deferred until revenue
- SMS confirmation (Twilio) — costs money
- Real AI appointment booking — Phase 3+
- User accounts / dashboard — Phase 3+
- Stripe payment integration — Phase 3+
