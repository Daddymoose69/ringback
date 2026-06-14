# Ringback Phase 2 — Full Marketing Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expand the single-page waitlist site into a full marketing website with 5 new pages, Framer Motion animations, Supabase storage, Resend email confirmation, and a password-protected admin panel.

**Architecture:** New lib modules (`lib/supabase.ts`, `lib/resend.ts`) are created first and mocked in all dependent tests. The existing `POST /api/waitlist` route is migrated from `fs` to Supabase. New pages are simple server/client components that compose existing and new shared components. Admin auth is enforced via Next.js middleware.

**Tech Stack:** Next.js 16.2.9 App Router, TypeScript, Tailwind v4 (CSS config only — NO `tailwind.config.ts`), Framer Motion, `@supabase/supabase-js`, `resend`, Jest 30 + React Testing Library 16, `setupFilesAfterEnv` (NOT `setupFilesAfterFramework`).

**CRITICAL — AGENTS.md warning:** This project uses Next.js 16.2.9 which has breaking API changes from your training data. Read `node_modules/next/dist/docs/` before writing any Next.js-specific code. In particular: `context.params` is a Promise (must be awaited), and the `NextRequest.ip` property was removed in v15 (use the `x-forwarded-for` header instead).

---

## File Map

```
# New files
lib/supabase.ts                              — Supabase client singleton
lib/resend.ts                                — Resend email sender
lib/__tests__/resend.test.ts                 — Unit tests for resend module
middleware.ts                                — HTTP Basic Auth for /admin
middleware.test.ts                           — Unit tests for middleware
components/AnimatedSection.tsx               — Scroll-triggered slide-up wrapper
components/CountUp.tsx                       — Animated stat counter
components/FaqAccordion.tsx                  — Accordion for FAQ page
components/__tests__/AnimatedSection.test.tsx
components/__tests__/CountUp.test.tsx
components/__tests__/FaqAccordion.test.tsx
app/pricing/page.tsx
app/how-it-works/page.tsx
app/faq/page.tsx
app/about/page.tsx
app/contact/page.tsx
app/admin/page.tsx                           — Server component reads Supabase
app/api/admin/export/route.ts                — GET — returns CSV

# Modified files
components/Nav.tsx                           — Add Features dropdown + mobile hamburger
components/__tests__/Nav.test.tsx            — New test file for Nav
components/WaitlistForm.tsx                  — Add name field
components/__tests__/WaitlistForm.test.tsx   — Update tests for name field
app/api/waitlist/route.ts                    — Migrate from fs to Supabase
app/api/waitlist/__tests__/route.test.ts     — Update tests to mock Supabase
app/page.tsx                                 — Wrap sections in AnimatedSection
components/SocialProof.tsx                   — Add CountUp to stats
package.json                                 — Add framer-motion, @supabase/supabase-js, resend
```

---

## Task 1: Install dependencies

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Install the three new packages**

```bash
cd C:\Users\kearn\missed-call-textback
npm install framer-motion @supabase/supabase-js resend
```

Expected output ends with something like:
```
added 3 packages
```
No errors.

- [ ] **Step 2: Verify existing tests still pass**

```bash
npm test -- --passWithNoTests
```

Expected: all 13 tests pass, zero failures.

- [ ] **Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: install framer-motion, supabase, resend"
```

---

## Task 2: Supabase client library

**Files:**
- Create: `lib/supabase.ts`

No unit test needed for this file — it's a thin wrapper around `createClient` with no logic of its own. It will be mocked in dependent tests.

- [ ] **Step 1: Create `lib/supabase.ts`**

```typescript
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!
)
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add lib/supabase.ts
git commit -m "feat: add Supabase client module"
```

---

## Task 3: Resend email module

**Files:**
- Create: `lib/resend.ts`
- Create: `lib/__tests__/resend.test.ts`

- [ ] **Step 1: Write the failing test**

Create `lib/__tests__/resend.test.ts`:

```typescript
/**
 * @jest-environment node
 */

jest.mock('resend', () => ({
  Resend: jest.fn(),
}))

import { Resend } from 'resend'
import { sendWaitlistConfirmation } from '../resend'

const mockSend = jest.fn()

describe('sendWaitlistConfirmation', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    delete process.env.RESEND_API_KEY
    delete process.env.FROM_EMAIL
    mockSend.mockResolvedValue({ id: 'email-123' })
    ;(Resend as jest.Mock).mockImplementation(() => ({
      emails: { send: mockSend },
    }))
  })

  it('does nothing when RESEND_API_KEY is not set', async () => {
    await sendWaitlistConfirmation('Mike', 'mike@example.com', '555-0100')
    expect(mockSend).not.toHaveBeenCalled()
  })

  it('sends an email when RESEND_API_KEY is set', async () => {
    process.env.RESEND_API_KEY = 'test-key'
    await sendWaitlistConfirmation('Mike', 'mike@example.com', '555-0100')
    expect(mockSend).toHaveBeenCalledTimes(1)
    const call = mockSend.mock.calls[0][0]
    expect(call.to).toBe('mike@example.com')
    expect(call.subject).toMatch(/waitlist/i)
    expect(call.html).toContain('Mike')
    expect(call.html).toContain('555-0100')
  })

  it('uses FROM_EMAIL env var when set', async () => {
    process.env.RESEND_API_KEY = 'test-key'
    process.env.FROM_EMAIL = 'hello@ringback.io'
    await sendWaitlistConfirmation('Dave', 'dave@example.com', '555-0200')
    const call = mockSend.mock.calls[0][0]
    expect(call.from).toBe('hello@ringback.io')
  })

  it('falls back to onboarding@resend.dev when FROM_EMAIL is not set', async () => {
    process.env.RESEND_API_KEY = 'test-key'
    await sendWaitlistConfirmation('Dave', 'dave@example.com', '555-0200')
    const call = mockSend.mock.calls[0][0]
    expect(call.from).toBe('onboarding@resend.dev')
  })

  it('does not throw if Resend.send fails', async () => {
    process.env.RESEND_API_KEY = 'test-key'
    mockSend.mockRejectedValueOnce(new Error('Resend down'))
    await expect(
      sendWaitlistConfirmation('Dave', 'dave@example.com', '555-0200')
    ).resolves.not.toThrow()
  })
})
```

- [ ] **Step 2: Run the test — expect it to fail**

```bash
npm test -- lib/__tests__/resend.test.ts
```

Expected: FAIL — `Cannot find module '../resend'`.

- [ ] **Step 3: Create `lib/resend.ts`**

```typescript
import { Resend } from 'resend'

function createResend(): Resend | null {
  if (!process.env.RESEND_API_KEY) return null
  return new Resend(process.env.RESEND_API_KEY)
}

function buildEmailHtml(name: string, phone: string): string {
  return `
    <div style="font-family:sans-serif;max-width:520px;margin:0 auto">
      <div style="background:#0c4a6e;padding:24px 32px;text-align:center">
        <div style="font-size:20px;font-weight:600;color:#7dd3fc">Ringback</div>
      </div>
      <div style="padding:32px">
        <h1 style="font-size:22px;font-weight:600;color:#0c4a6e">You're in. 🎉</h1>
        <p>Hey ${name}, thanks for joining the Ringback waitlist. You're one of the first people to sign up — we'll give you free beta access before we open to the public.</p>
        <div style="background:#f0f9ff;border-left:3px solid #0ea5e9;padding:14px 16px;margin:20px 0">
          <p style="font-weight:600;margin:0 0 8px">What happens next</p>
          <p style="margin:0">✓ We'll text you at ${phone} when beta opens<br>
          ✓ You'll lock in $79/mo forever (price goes up at launch)<br>
          ✓ No credit card needed until you're ready</p>
        </div>
        <p>Know another contractor, plumber, or HVAC tech who's tired of missing calls? Send them to <a href="https://ringback.vercel.app">ringback.vercel.app</a>.</p>
        <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0">
        <p style="font-size:12px;color:#94a3b8;text-align:center">
          Ringback · You're receiving this because you signed up at ringback.vercel.app
        </p>
      </div>
    </div>
  `
}

export async function sendWaitlistConfirmation(
  name: string,
  email: string,
  phone: string
): Promise<void> {
  const resend = createResend()
  if (!resend) return

  try {
    await resend.emails.send({
      from: process.env.FROM_EMAIL ?? 'onboarding@resend.dev',
      to: email,
      subject: "You're on the Ringback waitlist 🎉",
      html: buildEmailHtml(name, phone),
    })
  } catch (err) {
    console.error('[resend] failed to send confirmation email:', err)
  }
}
```

- [ ] **Step 4: Run the test — expect it to pass**

```bash
npm test -- lib/__tests__/resend.test.ts
```

Expected: PASS — 5 tests passing.

- [ ] **Step 5: Commit**

```bash
git add lib/resend.ts lib/__tests__/resend.test.ts
git commit -m "feat: add Resend email module with waitlist confirmation"
```

---

## Task 4: Update WaitlistForm to add name field

The existing form has email + phone. The spec requires a name field for personalised Supabase records and the email greeting.

**Files:**
- Modify: `components/WaitlistForm.tsx`
- Modify: `components/__tests__/WaitlistForm.test.tsx`

- [ ] **Step 1: Update the tests first (TDD)**

Replace the entire contents of `components/__tests__/WaitlistForm.test.tsx`:

```typescript
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import WaitlistForm from '../WaitlistForm'

const mockFetch = jest.fn()
global.fetch = mockFetch

describe('WaitlistForm', () => {
  beforeEach(() => {
    mockFetch.mockClear()
  })

  it('renders name, email, phone inputs and submit button', () => {
    render(<WaitlistForm buttonLabel="Get Early Access" />)
    expect(screen.getByPlaceholderText('Your name')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Email address')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Phone number')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Get Early Access' })).toBeInTheDocument()
  })

  it('sends name, email, and phone in the request body', async () => {
    mockFetch.mockResolvedValueOnce({ ok: true, json: async () => ({ success: true }) })
    render(<WaitlistForm buttonLabel="Get Early Access" />)
    fireEvent.change(screen.getByPlaceholderText('Your name'), { target: { value: 'Mike' } })
    fireEvent.change(screen.getByPlaceholderText('Email address'), { target: { value: 'mike@example.com' } })
    fireEvent.change(screen.getByPlaceholderText('Phone number'), { target: { value: '+15551234567' } })
    fireEvent.click(screen.getByRole('button', { name: 'Get Early Access' }))

    await waitFor(() => expect(mockFetch).toHaveBeenCalledTimes(1))
    const body = JSON.parse(mockFetch.mock.calls[0][1].body)
    expect(body.name).toBe('Mike')
    expect(body.email).toBe('mike@example.com')
    expect(body.phone).toBe('+15551234567')
  })

  it('disables inputs and button while submitting', async () => {
    let resolve: (v: unknown) => void
    mockFetch.mockImplementationOnce(() => new Promise((r) => { resolve = r }))

    render(<WaitlistForm buttonLabel="Get Early Access" />)
    fireEvent.change(screen.getByPlaceholderText('Your name'), { target: { value: 'Mike' } })
    fireEvent.change(screen.getByPlaceholderText('Email address'), { target: { value: 'test@example.com' } })
    fireEvent.change(screen.getByPlaceholderText('Phone number'), { target: { value: '+15551234567' } })
    fireEvent.click(screen.getByRole('button', { name: 'Get Early Access' }))

    expect(screen.getByPlaceholderText('Your name')).toBeDisabled()
    expect(screen.getByPlaceholderText('Email address')).toBeDisabled()
    expect(screen.getByPlaceholderText('Phone number')).toBeDisabled()
    expect(screen.getByRole('button')).toBeDisabled()

    resolve!({ ok: true, json: async () => ({ success: true }) })
  })

  it('replaces form with success message after successful submit', async () => {
    mockFetch.mockResolvedValueOnce({ ok: true, json: async () => ({ success: true }) })
    render(<WaitlistForm buttonLabel="Get Early Access" />)
    fireEvent.change(screen.getByPlaceholderText('Your name'), { target: { value: 'Mike' } })
    fireEvent.change(screen.getByPlaceholderText('Email address'), { target: { value: 'test@example.com' } })
    fireEvent.change(screen.getByPlaceholderText('Phone number'), { target: { value: '+15551234567' } })
    fireEvent.click(screen.getByRole('button', { name: 'Get Early Access' }))

    await waitFor(() => expect(screen.getByText(/you're on the list/i)).toBeInTheDocument())
    expect(screen.queryByPlaceholderText('Email address')).not.toBeInTheDocument()
  })

  it('shows error message when API returns non-ok response', async () => {
    mockFetch.mockResolvedValueOnce({ ok: false, json: async () => ({ error: 'Server error' }) })
    render(<WaitlistForm buttonLabel="Get Early Access" />)
    fireEvent.change(screen.getByPlaceholderText('Your name'), { target: { value: 'Mike' } })
    fireEvent.change(screen.getByPlaceholderText('Email address'), { target: { value: 'test@example.com' } })
    fireEvent.change(screen.getByPlaceholderText('Phone number'), { target: { value: '+15551234567' } })
    fireEvent.click(screen.getByRole('button', { name: 'Get Early Access' }))

    await waitFor(() => expect(screen.getByText(/something went wrong/i)).toBeInTheDocument())
  })

  it('shows error message when fetch throws', async () => {
    mockFetch.mockRejectedValueOnce(new Error('Network failure'))
    render(<WaitlistForm buttonLabel="Get Early Access" />)
    fireEvent.change(screen.getByPlaceholderText('Your name'), { target: { value: 'Mike' } })
    fireEvent.change(screen.getByPlaceholderText('Email address'), { target: { value: 'test@example.com' } })
    fireEvent.change(screen.getByPlaceholderText('Phone number'), { target: { value: '+15551234567' } })
    fireEvent.click(screen.getByRole('button', { name: 'Get Early Access' }))

    await waitFor(() => expect(screen.getByText(/something went wrong/i)).toBeInTheDocument())
  })
})
```

- [ ] **Step 2: Run tests — expect failures**

```bash
npm test -- components/__tests__/WaitlistForm.test.tsx
```

Expected: FAIL — "Your name" placeholder not found, `body.name` undefined.

- [ ] **Step 3: Update `components/WaitlistForm.tsx`**

Replace the entire file:

```typescript
'use client'

import { useState } from 'react'

interface WaitlistFormProps {
  buttonLabel: string
  darkMode?: boolean
}

const PHONE_RE = /^\+?[\d\s\-().]{7,15}$/

export default function WaitlistForm({ buttonLabel, darkMode = false }: WaitlistFormProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!PHONE_RE.test(phone)) {
      setStatus('error')
      return
    }
    setStatus('loading')
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone }),
      })
      if (!res.ok) throw new Error('Request failed')
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <p className="text-sky-600 font-semibold text-center py-4">
        You're on the list! We'll text you when we launch. 🎉
      </p>
    )
  }

  const inputBase =
    'rounded-lg border px-4 py-2.5 text-sm flex-1 min-w-0 focus:outline-none focus:ring-2 focus:ring-sky-400 disabled:opacity-50'
  const inputStyle = darkMode
    ? `${inputBase} bg-white/10 border-white/30 text-white placeholder-white/60`
    : `${inputBase} bg-white border-slate-200 text-slate-800 placeholder-slate-400`

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="flex flex-col sm:flex-row gap-2 mb-2">
        <input
          type="text"
          required
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={status === 'loading'}
          className={inputStyle}
        />
        <input
          type="email"
          required
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={status === 'loading'}
          className={inputStyle}
        />
      </div>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="tel"
          required
          placeholder="Phone number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          disabled={status === 'loading'}
          className={inputStyle}
        />
        <button
          type="submit"
          disabled={status === 'loading'}
          className="bg-sky-500 hover:bg-sky-600 text-white font-semibold text-sm px-6 py-2.5 rounded-lg whitespace-nowrap disabled:opacity-60 transition-colors"
        >
          {status === 'loading' ? '...' : buttonLabel}
        </button>
      </div>
      {status === 'error' && (
        <p className="text-red-400 text-xs mt-2">Something went wrong — try again</p>
      )}
    </form>
  )
}
```

- [ ] **Step 4: Run tests — expect pass**

```bash
npm test -- components/__tests__/WaitlistForm.test.tsx
```

Expected: PASS — 6 tests passing.

- [ ] **Step 5: Run all tests to check for regressions**

```bash
npm test
```

Expected: all tests pass.

- [ ] **Step 6: Commit**

```bash
git add components/WaitlistForm.tsx components/__tests__/WaitlistForm.test.tsx
git commit -m "feat: add name field to WaitlistForm"
```

---

## Task 5: Migrate /api/waitlist route to Supabase

Replace `fs`-based storage with Supabase, add Resend email, accept `name` field.

**Files:**
- Modify: `app/api/waitlist/route.ts`
- Modify: `app/api/waitlist/__tests__/route.test.ts`

- [ ] **Step 1: Update the tests first (TDD)**

Replace the entire contents of `app/api/waitlist/__tests__/route.test.ts`:

```typescript
/**
 * @jest-environment node
 */

jest.mock('@/lib/supabase', () => ({
  supabase: { from: jest.fn() },
}))

jest.mock('@/lib/resend', () => ({
  sendWaitlistConfirmation: jest.fn(),
}))

import { supabase } from '@/lib/supabase'
import { sendWaitlistConfirmation } from '@/lib/resend'
import { POST, rateLimit } from '../route'
import { NextRequest } from 'next/server'

const mockInsert = jest.fn()

function makeRequest(body: object, ip = '1.2.3.4') {
  return new NextRequest('http://localhost/api/waitlist', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
    body: JSON.stringify(body),
  })
}

const VALID_BODY = { name: 'Mike', email: 'test@example.com', phone: '+15551234567' }

describe('POST /api/waitlist', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    rateLimit.clear()
    mockInsert.mockResolvedValue({ error: null, data: [{ id: 'abc' }] })
    ;(sendWaitlistConfirmation as jest.Mock).mockResolvedValue(undefined)
    ;(supabase.from as jest.Mock).mockReturnValue({ insert: mockInsert })
  })

  it('returns 400 when name is missing', async () => {
    const res = await POST(makeRequest({ email: 'test@example.com', phone: '+15551234567' }))
    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.error).toMatch(/name/i)
  })

  it('returns 400 when email is missing', async () => {
    const res = await POST(makeRequest({ name: 'Mike', phone: '+15551234567' }))
    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.error).toMatch(/email/i)
  })

  it('returns 400 when email is invalid', async () => {
    const res = await POST(makeRequest({ name: 'Mike', email: 'not-an-email', phone: '+15551234567' }))
    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.error).toMatch(/email/i)
  })

  it('returns 400 when phone is missing', async () => {
    const res = await POST(makeRequest({ name: 'Mike', email: 'test@example.com' }))
    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.error).toMatch(/phone/i)
  })

  it('returns 400 when phone is invalid', async () => {
    const res = await POST(makeRequest({ name: 'Mike', email: 'test@example.com', phone: 'abc' }))
    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.error).toMatch(/phone/i)
  })

  it('returns 200 and inserts into Supabase for valid input', async () => {
    const res = await POST(makeRequest(VALID_BODY))
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.success).toBe(true)
    expect(mockFrom).toHaveBeenCalledWith('waitlist_signups')
    expect(mockInsert).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Mike', email: 'test@example.com', phone: '+15551234567' })
    )
  })

  it('sends confirmation email after successful insert', async () => {
    await POST(makeRequest(VALID_BODY))
    expect(sendWaitlistConfirmation).toHaveBeenCalledWith('Mike', 'test@example.com', '+15551234567')
  })

  it('returns 429 on second submission from same IP within an hour', async () => {
    const ip = '99.99.99.99'
    await POST(makeRequest(VALID_BODY, ip))
    const res = await POST(makeRequest({ ...VALID_BODY, email: 'other@example.com' }, ip))
    expect(res.status).toBe(429)
    const body = await res.json()
    expect(body.error).toMatch(/too many/i)
  })

  it('returns 500 when Supabase insert fails', async () => {
    mockInsert.mockResolvedValueOnce({ error: { message: 'DB error' }, data: null })
    const res = await POST(makeRequest(VALID_BODY))
    expect(res.status).toBe(500)
  })

  it('returns 400 for malformed JSON body', async () => {
    const req = new NextRequest('http://localhost/api/waitlist', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '5.5.5.5' },
      body: 'not json',
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })
})
```

- [ ] **Step 2: Run tests — expect failures**

```bash
npm test -- app/api/waitlist/__tests__/route.test.ts
```

Expected: FAIL — route still uses `fs`, `name` field not accepted.

- [ ] **Step 3: Replace `app/api/waitlist/route.ts`**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { createHash } from 'crypto'
import { supabase } from '@/lib/supabase'
import { sendWaitlistConfirmation } from '@/lib/resend'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^\+?[\d\s\-().]{7,15}$/
const RATE_LIMIT_MS = 60 * 60 * 1000

export const rateLimit = new Map<string, number>()

export async function POST(req: NextRequest): Promise<NextResponse> {
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown'

  const lastSubmit = rateLimit.get(ip)
  if (lastSubmit !== undefined && Date.now() - lastSubmit < RATE_LIMIT_MS) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  let name: string
  let email: string
  let phone: string
  try {
    const body = await req.json()
    name = (body.name ?? '').trim()
    email = (body.email ?? '').trim()
    phone = (body.phone ?? '').trim()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  if (!name) {
    return NextResponse.json({ error: 'Name is required' }, { status: 400 })
  }
  if (!email || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: 'Valid email is required' }, { status: 400 })
  }
  if (!phone || !PHONE_RE.test(phone)) {
    return NextResponse.json({ error: 'Valid phone number is required' }, { status: 400 })
  }

  const ipHash = createHash('sha256').update(ip).digest('hex')

  const { error } = await supabase
    .from('waitlist_signups')
    .insert({ name, email, phone, ip_hash: ipHash })

  if (error) {
    console.error('[waitlist] Supabase insert error:', error)
    return NextResponse.json({ error: 'Failed to save signup' }, { status: 500 })
  }

  rateLimit.set(ip, Date.now())

  await sendWaitlistConfirmation(name, email, phone)

  return NextResponse.json({ success: true })
}
```

- [ ] **Step 4: Run route tests — expect pass**

```bash
npm test -- app/api/waitlist/__tests__/route.test.ts
```

Expected: PASS — 9 tests passing.

- [ ] **Step 5: Run all tests**

```bash
npm test
```

Expected: all tests pass.

- [ ] **Step 6: Commit**

```bash
git add app/api/waitlist/route.ts app/api/waitlist/__tests__/route.test.ts
git commit -m "feat: migrate waitlist route to Supabase, add email confirmation"
```

---

## Task 6: Admin auth middleware

**Files:**
- Create: `middleware.ts`
- Create: `middleware.test.ts`

- [ ] **Step 1: Write the failing test**

Create `middleware.test.ts` at the project root:

```typescript
/**
 * @jest-environment node
 */
import { middleware } from './middleware'
import { NextRequest } from 'next/server'

function makeAdminRequest(authHeader?: string) {
  return new NextRequest('http://localhost/admin', {
    headers: authHeader ? { authorization: authHeader } : {},
  })
}

function encodeBasicAuth(user: string, pass: string) {
  return 'Basic ' + Buffer.from(`${user}:${pass}`).toString('base64')
}

describe('admin middleware', () => {
  const originalEnv = process.env

  beforeEach(() => {
    process.env = { ...originalEnv, ADMIN_PASSWORD: 'secret123' }
  })

  afterEach(() => {
    process.env = originalEnv
  })

  it('returns 401 when no Authorization header is present', async () => {
    const res = await middleware(makeAdminRequest())
    expect(res).not.toBeNull()
    expect(res!.status).toBe(401)
    expect(res!.headers.get('WWW-Authenticate')).toContain('Basic')
  })

  it('returns 401 when password is wrong', async () => {
    const res = await middleware(makeAdminRequest(encodeBasicAuth('user', 'wrongpassword')))
    expect(res!.status).toBe(401)
  })

  it('returns undefined (allow) when password is correct', async () => {
    const res = await middleware(makeAdminRequest(encodeBasicAuth('user', 'secret123')))
    expect(res).toBeUndefined()
  })

  it('returns 401 when ADMIN_PASSWORD env var is not set', async () => {
    delete process.env.ADMIN_PASSWORD
    const res = await middleware(makeAdminRequest(encodeBasicAuth('user', '')))
    expect(res!.status).toBe(401)
  })
})
```

- [ ] **Step 2: Run the test — expect failure**

```bash
npm test -- middleware.test.ts
```

Expected: FAIL — `Cannot find module './middleware'`.

- [ ] **Step 3: Create `middleware.ts`**

```typescript
import { NextRequest, NextResponse } from 'next/server'

export function middleware(req: NextRequest): NextResponse | undefined {
  const auth = req.headers.get('authorization') ?? ''
  const [scheme, encoded] = auth.split(' ')

  if (scheme !== 'Basic' || !encoded) {
    return new NextResponse('Unauthorized', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="Ringback Admin"' },
    })
  }

  let pass: string
  try {
    const decoded = atob(encoded)
    pass = decoded.slice(decoded.indexOf(':') + 1)
  } catch {
    return new NextResponse('Unauthorized', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="Ringback Admin"' },
    })
  }

  if (!process.env.ADMIN_PASSWORD || pass !== process.env.ADMIN_PASSWORD) {
    return new NextResponse('Unauthorized', {
      status: 401,
      headers: { 'WWW-Authenticate': 'Basic realm="Ringback Admin"' },
    })
  }

  return undefined
}

export const config = {
  matcher: ['/admin', '/admin/:path*', '/api/admin/:path*'],
}
```

- [ ] **Step 4: Run the test — expect pass**

```bash
npm test -- middleware.test.ts
```

Expected: PASS — 4 tests passing.

- [ ] **Step 5: Run all tests**

```bash
npm test
```

Expected: all tests pass.

- [ ] **Step 6: Commit**

```bash
git add middleware.ts middleware.test.ts
git commit -m "feat: add HTTP Basic Auth middleware for /admin routes"
```

---

## Task 7: AnimatedSection component

Scroll-triggered slide-up wrapper that respects `prefers-reduced-motion`.

**Files:**
- Create: `components/AnimatedSection.tsx`
- Create: `components/__tests__/AnimatedSection.test.tsx`

- [ ] **Step 1: Write the failing test**

Create `components/__tests__/AnimatedSection.test.tsx`:

```typescript
import { render, screen } from '@testing-library/react'
import AnimatedSection from '../AnimatedSection'

jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
      <div {...props}>{children}</div>
    ),
  },
  useInView: () => true,
  useReducedMotion: () => false,
}))

describe('AnimatedSection', () => {
  it('renders children', () => {
    render(
      <AnimatedSection>
        <p>Hello world</p>
      </AnimatedSection>
    )
    expect(screen.getByText('Hello world')).toBeInTheDocument()
  })

  it('accepts a delay prop without error', () => {
    render(
      <AnimatedSection delay={0.2}>
        <p>Delayed</p>
      </AnimatedSection>
    )
    expect(screen.getByText('Delayed')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run the test — expect failure**

```bash
npm test -- components/__tests__/AnimatedSection.test.tsx
```

Expected: FAIL — `Cannot find module '../AnimatedSection'`.

- [ ] **Step 3: Create `components/AnimatedSection.tsx`**

```typescript
'use client'

import { motion, useInView, useReducedMotion } from 'framer-motion'
import { useRef } from 'react'

interface AnimatedSectionProps {
  children: React.ReactNode
  delay?: number
  className?: string
}

export default function AnimatedSection({ children, delay = 0, className }: AnimatedSectionProps) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const reducedMotion = useReducedMotion()

  const initial = reducedMotion ? {} : { opacity: 0, y: 24 }
  const animate = reducedMotion ? {} : inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }

  return (
    <motion.div
      ref={ref}
      initial={initial}
      animate={animate}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
```

- [ ] **Step 4: Run the test — expect pass**

```bash
npm test -- components/__tests__/AnimatedSection.test.tsx
```

Expected: PASS — 2 tests passing.

- [ ] **Step 5: Commit**

```bash
git add components/AnimatedSection.tsx components/__tests__/AnimatedSection.test.tsx
git commit -m "feat: add AnimatedSection scroll-triggered slide-up component"
```

---

## Task 8: CountUp component

Animated stat counter that animates from 0 to target when scrolled into view.

**Files:**
- Create: `components/CountUp.tsx`
- Create: `components/__tests__/CountUp.test.tsx`

- [ ] **Step 1: Write the failing test**

Create `components/__tests__/CountUp.test.tsx`:

```typescript
import { render, screen } from '@testing-library/react'
import CountUp from '../CountUp'

jest.mock('framer-motion', () => ({
  useInView: () => true,
  useMotionValue: (initial: number) => ({
    get: () => initial,
    set: jest.fn(),
  }),
  animate: jest.fn((from: unknown, to: number, opts: { onUpdate?: (v: number) => void }) => {
    opts.onUpdate?.(to)
    return { stop: jest.fn() }
  }),
}))

describe('CountUp', () => {
  it('renders the target number as text', () => {
    render(<CountUp to={62} />)
    expect(screen.getByText('62')).toBeInTheDocument()
  })

  it('renders with a suffix', () => {
    render(<CountUp to={800} suffix="+" />)
    expect(screen.getByText('800+')).toBeInTheDocument()
  })

  it('rounds decimal values', () => {
    render(<CountUp to={99} />)
    expect(screen.getByText('99')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run the test — expect failure**

```bash
npm test -- components/__tests__/CountUp.test.tsx
```

Expected: FAIL — `Cannot find module '../CountUp'`.

- [ ] **Step 3: Create `components/CountUp.tsx`**

```typescript
'use client'

import { useInView, useMotionValue, animate } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'

interface CountUpProps {
  to: number
  suffix?: string
}

export default function CountUp({ to, suffix = '' }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null)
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

  return (
    <span ref={ref}>
      {display}
      {suffix}
    </span>
  )
}
```

- [ ] **Step 4: Run the test — expect pass**

```bash
npm test -- components/__tests__/CountUp.test.tsx
```

Expected: PASS — 3 tests passing.

- [ ] **Step 5: Commit**

```bash
git add components/CountUp.tsx components/__tests__/CountUp.test.tsx
git commit -m "feat: add CountUp animated stat counter component"
```

---

## Task 9: Updated Nav — Features dropdown + mobile hamburger

**Files:**
- Modify: `components/Nav.tsx`
- Create: `components/__tests__/Nav.test.tsx`

- [ ] **Step 1: Write the failing tests**

Create `components/__tests__/Nav.test.tsx`:

```typescript
import { render, screen, fireEvent } from '@testing-library/react'
import Nav from '../Nav'

jest.mock('next/link', () => ({
  __esModule: true,
  default: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...props}>{children}</a>
  ),
}))

describe('Nav', () => {
  it('renders the Ringback logo', () => {
    render(<Nav />)
    expect(screen.getByText('Ringback')).toBeInTheDocument()
  })

  it('renders Pricing, About, Contact links', () => {
    render(<Nav />)
    expect(screen.getByRole('link', { name: /pricing/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /about/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /contact/i })).toBeInTheDocument()
  })

  it('renders Features button that toggles dropdown', () => {
    render(<Nav />)
    const featuresBtn = screen.getByRole('button', { name: /features/i })
    expect(featuresBtn).toBeInTheDocument()

    expect(screen.queryByRole('link', { name: /how it works/i })).not.toBeInTheDocument()
    fireEvent.click(featuresBtn)
    expect(screen.getByRole('link', { name: /how it works/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /faq/i })).toBeInTheDocument()
  })

  it('closes dropdown when clicking outside', () => {
    render(<Nav />)
    fireEvent.click(screen.getByRole('button', { name: /features/i }))
    expect(screen.getByRole('link', { name: /how it works/i })).toBeInTheDocument()
    fireEvent.click(document.body)
    expect(screen.queryByRole('link', { name: /how it works/i })).not.toBeInTheDocument()
  })

  it('renders a hamburger button on mobile (aria-label)', () => {
    render(<Nav />)
    expect(screen.getByRole('button', { name: /open menu/i })).toBeInTheDocument()
  })

  it('opens and closes the mobile menu', () => {
    render(<Nav />)
    const hamburger = screen.getByRole('button', { name: /open menu/i })
    fireEvent.click(hamburger)
    expect(screen.getByRole('button', { name: /close menu/i })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /close menu/i }))
    expect(screen.getByRole('button', { name: /open menu/i })).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run the tests — expect failures**

```bash
npm test -- components/__tests__/Nav.test.tsx
```

Expected: FAIL — current Nav has no dropdown, no hamburger.

- [ ] **Step 3: Replace `components/Nav.tsx`**

```typescript
'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'

export default function Nav() {
  const [featuresOpen, setFeaturesOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setFeaturesOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-slate-100">
      <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="text-sky-500 font-extrabold text-xl tracking-tight">
          Ringback
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-6 text-sm text-slate-600">
          <div className="relative" ref={dropdownRef}>
            <button
              aria-label="Features"
              onClick={() => setFeaturesOpen((v) => !v)}
              className="hover:text-sky-600 transition-colors flex items-center gap-1"
            >
              Features ▾
            </button>
            {featuresOpen && (
              <div className="absolute top-full left-0 mt-2 w-44 bg-white border border-slate-100 rounded-xl shadow-md py-1 z-50">
                <Link
                  href="/how-it-works"
                  onClick={() => setFeaturesOpen(false)}
                  className="block px-4 py-2 text-sm hover:bg-sky-50 hover:text-sky-600"
                >
                  How it works
                </Link>
                <Link
                  href="/faq"
                  onClick={() => setFeaturesOpen(false)}
                  className="block px-4 py-2 text-sm hover:bg-sky-50 hover:text-sky-600"
                >
                  FAQ
                </Link>
              </div>
            )}
          </div>
          <Link href="/pricing" className="hover:text-sky-600 transition-colors">Pricing</Link>
          <Link href="/about" className="hover:text-sky-600 transition-colors">About</Link>
          <Link href="/contact" className="hover:text-sky-600 transition-colors">Contact</Link>
          <Link
            href="/pricing#waitlist"
            className="bg-sky-500 hover:bg-sky-600 text-white font-semibold px-5 py-2 rounded-lg transition-colors"
          >
            Start Free Trial
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMobileOpen((v) => !v)}
          className="md:hidden text-slate-600 hover:text-sky-600 transition-colors"
        >
          {mobileOpen ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-6 py-4 flex flex-col gap-4 text-sm text-slate-600">
          <p className="font-semibold text-slate-400 text-xs uppercase tracking-wider">Features</p>
          <Link href="/how-it-works" onClick={() => setMobileOpen(false)} className="pl-3 hover:text-sky-600">How it works</Link>
          <Link href="/faq" onClick={() => setMobileOpen(false)} className="pl-3 hover:text-sky-600">FAQ</Link>
          <Link href="/pricing" onClick={() => setMobileOpen(false)} className="hover:text-sky-600">Pricing</Link>
          <Link href="/about" onClick={() => setMobileOpen(false)} className="hover:text-sky-600">About</Link>
          <Link href="/contact" onClick={() => setMobileOpen(false)} className="hover:text-sky-600">Contact</Link>
          <Link
            href="/pricing#waitlist"
            onClick={() => setMobileOpen(false)}
            className="bg-sky-500 text-white text-center font-semibold px-5 py-2 rounded-lg"
          >
            Start Free Trial
          </Link>
        </div>
      )}
    </nav>
  )
}
```

- [ ] **Step 4: Run the tests — expect pass**

```bash
npm test -- components/__tests__/Nav.test.tsx
```

Expected: PASS — 6 tests passing.

- [ ] **Step 5: Run all tests**

```bash
npm test
```

Expected: all tests pass.

- [ ] **Step 6: Commit**

```bash
git add components/Nav.tsx components/__tests__/Nav.test.tsx
git commit -m "feat: update Nav with Features dropdown and mobile hamburger"
```

---

## Task 10: FaqAccordion component

**Files:**
- Create: `components/FaqAccordion.tsx`
- Create: `components/__tests__/FaqAccordion.test.tsx`

- [ ] **Step 1: Write the failing test**

Create `components/__tests__/FaqAccordion.test.tsx`:

```typescript
import { render, screen, fireEvent } from '@testing-library/react'
import FaqAccordion from '../FaqAccordion'

const ITEMS = [
  { q: 'What is Ringback?', a: 'It texts back missed callers.' },
  { q: 'How much does it cost?', a: '$79 per month.' },
]

describe('FaqAccordion', () => {
  it('renders all question buttons', () => {
    render(<FaqAccordion items={ITEMS} />)
    expect(screen.getByRole('button', { name: /what is ringback/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /how much does it cost/i })).toBeInTheDocument()
  })

  it('answers are hidden initially', () => {
    render(<FaqAccordion items={ITEMS} />)
    expect(screen.queryByText('It texts back missed callers.')).not.toBeInTheDocument()
  })

  it('clicking a question reveals its answer', () => {
    render(<FaqAccordion items={ITEMS} />)
    fireEvent.click(screen.getByRole('button', { name: /what is ringback/i }))
    expect(screen.getByText('It texts back missed callers.')).toBeInTheDocument()
  })

  it('clicking same question again hides the answer', () => {
    render(<FaqAccordion items={ITEMS} />)
    const btn = screen.getByRole('button', { name: /what is ringback/i })
    fireEvent.click(btn)
    fireEvent.click(btn)
    expect(screen.queryByText('It texts back missed callers.')).not.toBeInTheDocument()
  })

  it('only one answer is shown at a time', () => {
    render(<FaqAccordion items={ITEMS} />)
    fireEvent.click(screen.getByRole('button', { name: /what is ringback/i }))
    fireEvent.click(screen.getByRole('button', { name: /how much does it cost/i }))
    expect(screen.queryByText('It texts back missed callers.')).not.toBeInTheDocument()
    expect(screen.getByText('$79 per month.')).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run — expect failure**

```bash
npm test -- components/__tests__/FaqAccordion.test.tsx
```

Expected: FAIL — `Cannot find module '../FaqAccordion'`.

- [ ] **Step 3: Create `components/FaqAccordion.tsx`**

```typescript
'use client'

import { useState } from 'react'

interface FaqItem {
  q: string
  a: string
}

interface FaqAccordionProps {
  items: FaqItem[]
}

export default function FaqAccordion({ items }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  function toggle(i: number) {
    setOpenIndex((current) => (current === i ? null : i))
  }

  return (
    <div className="divide-y divide-slate-100">
      {items.map((item, i) => (
        <div key={i}>
          <button
            onClick={() => toggle(i)}
            aria-expanded={openIndex === i}
            className="w-full text-left py-4 flex justify-between items-center gap-4 text-slate-800 font-medium hover:text-sky-600 transition-colors"
          >
            {item.q}
            <span className="text-sky-500 text-lg flex-shrink-0">
              {openIndex === i ? '−' : '+'}
            </span>
          </button>
          {openIndex === i && (
            <p className="pb-4 text-slate-600 leading-relaxed">{item.a}</p>
          )}
        </div>
      ))}
    </div>
  )
}
```

- [ ] **Step 4: Run — expect pass**

```bash
npm test -- components/__tests__/FaqAccordion.test.tsx
```

Expected: PASS — 5 tests passing.

- [ ] **Step 5: Commit**

```bash
git add components/FaqAccordion.tsx components/__tests__/FaqAccordion.test.tsx
git commit -m "feat: add FaqAccordion component"
```

---

## Task 11: Pricing page

**Files:**
- Create: `app/pricing/page.tsx`

No dedicated test file — smoke-tested as part of Task 18's full test run. The page is a pure server component with no logic.

- [ ] **Step 1: Create `app/pricing/page.tsx`**

```typescript
import Nav from '@/components/Nav'
import WaitlistForm from '@/components/WaitlistForm'
import AnimatedSection from '@/components/AnimatedSection'

const FEATURES = [
  'Text-back in under 5 seconds',
  'AI books appointments 24/7',
  'Unlimited text messages',
  'Google Calendar integration',
  'Custom greeting messages',
  'Smart follow-up sequences',
  'Lead qualification AI',
  'Real-time job notifications',
  'Analytics dashboard',
  'Custom business hours',
  'Multi-timezone support',
  'Priority support',
  'Call transcript summaries',
  'Spam call filtering',
]

export default function PricingPage() {
  return (
    <>
      <Nav />
      <main>
        {/* Header */}
        <div className="bg-sky-50 py-16 px-6 text-center border-b border-sky-100">
          <p className="text-sky-500 text-xs font-semibold tracking-widest uppercase mb-3">Pricing</p>
          <h1 className="text-4xl font-bold text-[#0c4a6e] mb-3">Simple pricing. No surprises.</h1>
          <p className="text-slate-500">One plan. Everything included. Cancel anytime.</p>
        </div>

        {/* Pricing card */}
        <AnimatedSection>
          <div className="py-16 px-6">
            <div className="max-w-md mx-auto bg-white border-2 border-sky-400 rounded-2xl p-8 relative">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-sky-500 text-white text-xs font-bold px-4 py-1.5 rounded-full tracking-wide">
                MOST POPULAR
              </div>
              <div className="text-center mb-8">
                <p className="text-[#0c4a6e] font-bold mb-2">Pro Plan</p>
                <div className="text-5xl font-bold text-[#0c4a6e]">
                  $79<span className="text-lg font-normal text-slate-400">/mo</span>
                </div>
                <p className="text-slate-400 text-sm mt-1">Cancel anytime · No setup fees</p>
              </div>
              <ul className="grid grid-cols-2 gap-2 mb-8">
                {FEATURES.map((f) => (
                  <li key={f} className="flex gap-2 items-start text-sm text-slate-700">
                    <span className="text-sky-500 font-bold mt-0.5">✓</span>
                    {f}
                  </li>
                ))}
              </ul>
              <div id="waitlist">
                <WaitlistForm buttonLabel="Join Waitlist — Free Beta" />
              </div>
            </div>
          </div>
        </AnimatedSection>

        {/* Guarantee bar */}
        <div className="bg-green-50 border-y border-green-100 py-4 px-6 text-center">
          <p className="text-green-700 text-sm font-medium">
            ✓ 30-day money-back guarantee &nbsp;·&nbsp; ✓ No credit card to join waitlist &nbsp;·&nbsp; ✓ Lock in beta pricing forever
          </p>
        </div>

        {/* Comparison */}
        <AnimatedSection>
          <div className="py-16 px-6 text-center">
            <h2 className="text-2xl font-bold text-[#0c4a6e] mb-8">How we compare</h2>
            <div className="max-w-2xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-red-50 rounded-xl p-6">
                <p className="font-bold text-red-600 mb-1">Hiring a receptionist</p>
                <p className="text-slate-500 text-sm">$3,000–$4,500/mo</p>
              </div>
              <div className="bg-red-50 rounded-xl p-6">
                <p className="font-bold text-red-600 mb-1">Missing 1 job/week</p>
                <p className="text-slate-500 text-sm">$3,200+/mo lost</p>
              </div>
              <div className="bg-green-50 border-2 border-green-400 rounded-xl p-6">
                <p className="font-bold text-green-700 mb-1">Ringback</p>
                <p className="text-green-700 font-bold">$79/mo</p>
              </div>
            </div>
          </div>
        </AnimatedSection>
      </main>
    </>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add app/pricing/page.tsx
git commit -m "feat: add /pricing page"
```

---

## Task 12: How It Works page

**Files:**
- Create: `app/how-it-works/page.tsx`

- [ ] **Step 1: Create `app/how-it-works/page.tsx`**

```typescript
import Nav from '@/components/Nav'
import WaitlistForm from '@/components/WaitlistForm'
import AnimatedSection from '@/components/AnimatedSection'
import Link from 'next/link'

const STEPS = [
  {
    number: '1',
    title: 'Miss the call',
    body: "A customer calls while you're on a job. Your phone rings and goes to voicemail. You miss it. Normally that job is gone.",
  },
  {
    number: '2',
    title: 'Ringback texts back in 5 seconds',
    body: 'Ringback automatically sends a friendly text: "Hey, sorry I missed you! How can I help?" The customer replies like they\'d text anyone.',
  },
  {
    number: '3',
    title: 'AI qualifies the lead and books the job',
    body: "Ringback's AI asks the right questions (what's the issue? when are you free?), checks your Google Calendar, and books the appointment — all without you lifting a finger.",
  },
]

const FAQ_TEASER = [
  { q: 'Do I need to change my phone number?', a: 'No. Ringback works with your existing number.' },
  { q: 'What if someone texts back at 2am?', a: 'Ringback handles it. Outside your business hours it collects info and schedules a callback.' },
  { q: 'How does the AI book appointments?', a: 'It connects to your Google Calendar, finds open slots, and proposes times to the customer via text.' },
]

export default function HowItWorksPage() {
  return (
    <>
      <Nav />
      <main>
        <div className="bg-sky-50 py-16 px-6 text-center border-b border-sky-100">
          <p className="text-sky-500 text-xs font-semibold tracking-widest uppercase mb-3">How It Works</p>
          <h1 className="text-4xl font-bold text-[#0c4a6e] mb-3">From missed call to booked job</h1>
          <p className="text-slate-500">Fully automatic. Takes 10 minutes to set up.</p>
        </div>

        <div className="py-20 px-6 max-w-3xl mx-auto">
          {STEPS.map((step, i) => (
            <AnimatedSection key={step.number} delay={i * 0.1}>
              <div className="flex gap-6 mb-14">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-sky-500 text-white font-bold text-lg flex items-center justify-center">
                  {step.number}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-[#0c4a6e] mb-2">{step.title}</h2>
                  <p className="text-slate-600 leading-relaxed">{step.body}</p>
                </div>
              </div>
            </AnimatedSection>
          ))}
        </div>

        {/* FAQ teaser */}
        <AnimatedSection>
          <div className="bg-sky-50 py-16 px-6 border-t border-sky-100">
            <div className="max-w-2xl mx-auto">
              <h2 className="text-2xl font-bold text-[#0c4a6e] mb-8 text-center">Common questions</h2>
              <div className="divide-y divide-sky-100">
                {FAQ_TEASER.map((item) => (
                  <div key={item.q} className="py-4">
                    <p className="font-semibold text-slate-800 mb-1">{item.q}</p>
                    <p className="text-slate-600 text-sm">{item.a}</p>
                  </div>
                ))}
              </div>
              <p className="mt-8 text-center">
                <Link href="/faq" className="text-sky-500 hover:text-sky-600 font-semibold">
                  See all FAQ →
                </Link>
              </p>
            </div>
          </div>
        </AnimatedSection>

        {/* CTA */}
        <div className="py-20 px-6 bg-[#0c4a6e] text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to stop missing jobs?</h2>
          <p className="text-sky-200 mb-8">Join the waitlist — free beta access, no credit card.</p>
          <div className="max-w-lg mx-auto">
            <WaitlistForm buttonLabel="Get Free Beta Access" darkMode />
          </div>
        </div>
      </main>
    </>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add app/how-it-works/page.tsx
git commit -m "feat: add /how-it-works page"
```

---

## Task 13: FAQ page

**Files:**
- Create: `app/faq/page.tsx`

- [ ] **Step 1: Create `app/faq/page.tsx`**

```typescript
import Nav from '@/components/Nav'
import FaqAccordion from '@/components/FaqAccordion'
import WaitlistForm from '@/components/WaitlistForm'
import AnimatedSection from '@/components/AnimatedSection'

const FAQ_ITEMS = [
  {
    q: 'Do I need to change my phone number?',
    a: 'No. Ringback works with your existing phone number. There are no changes to how you receive calls.',
  },
  {
    q: 'What if a customer texts back at 2am?',
    a: "Ringback handles it. You set your business hours in your dashboard; outside them, the AI collects info and schedules a callback for the morning.",
  },
  {
    q: 'How does the AI actually book appointments?',
    a: 'It connects to your Google Calendar, finds your available slots, and proposes times to the customer via text. The customer picks a time and it gets added to your calendar automatically.',
  },
  {
    q: 'Does it work with any phone carrier?',
    a: 'Yes. Ringback works regardless of your carrier — AT&T, Verizon, T-Mobile, or any other.',
  },
  {
    q: "What happens when I answer the call?",
    a: 'Nothing — Ringback only activates on missed calls. If you answer, the call proceeds as normal.',
  },
  {
    q: 'Can I customize the messages the AI sends?',
    a: 'Yes. You can set a custom greeting, tone, and follow-up sequence in your dashboard. Default messages are professionally written and ready to use out of the box.',
  },
  {
    q: 'Is there a limit to how many texts it can send?',
    a: 'No. Unlimited messages are included on the Pro Plan.',
  },
  {
    q: 'What if a customer calls from a landline?',
    a: "Ringback detects landline calls and logs them as missed calls in your dashboard. SMS isn't possible on landlines, so the AI can't text back — but you'll still see every missed call.",
  },
  {
    q: 'Can I cancel anytime?',
    a: 'Yes. No contracts, no cancellation fees. Cancel from your dashboard and you won't be charged again.',
  },
  {
    q: 'What does "beta pricing" mean?',
    a: "Early waitlist members lock in $79/mo forever, even when the price increases at public launch. You're locking in the founder rate.",
  },
]

export default function FaqPage() {
  return (
    <>
      <Nav />
      <main>
        <div className="bg-sky-50 py-16 px-6 text-center border-b border-sky-100">
          <p className="text-sky-500 text-xs font-semibold tracking-widest uppercase mb-3">FAQ</p>
          <h1 className="text-4xl font-bold text-[#0c4a6e] mb-3">Frequently asked questions</h1>
          <p className="text-slate-500">Can't find an answer? Email us at hello@ringback.io</p>
        </div>

        <AnimatedSection>
          <div className="py-16 px-6 max-w-2xl mx-auto">
            <FaqAccordion items={FAQ_ITEMS} />
          </div>
        </AnimatedSection>

        <div className="py-16 px-6 bg-[#0c4a6e] text-center">
          <h2 className="text-2xl font-bold text-white mb-3">Still have questions?</h2>
          <p className="text-sky-200 mb-8">Join the waitlist and we'll reach out personally.</p>
          <div className="max-w-lg mx-auto">
            <WaitlistForm buttonLabel="Join Waitlist" darkMode />
          </div>
        </div>
      </main>
    </>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add app/faq/page.tsx
git commit -m "feat: add /faq page"
```

---

## Task 14: About page

**Files:**
- Create: `app/about/page.tsx`

- [ ] **Step 1: Create `app/about/page.tsx`**

```typescript
import Nav from '@/components/Nav'
import WaitlistForm from '@/components/WaitlistForm'
import AnimatedSection from '@/components/AnimatedSection'

export default function AboutPage() {
  return (
    <>
      <Nav />
      <main>
        <div className="bg-sky-50 py-16 px-6 text-center border-b border-sky-100">
          <p className="text-sky-500 text-xs font-semibold tracking-widest uppercase mb-3">About</p>
          <h1 className="text-4xl font-bold text-[#0c4a6e] mb-3">Built for the trades</h1>
          <p className="text-slate-500 max-w-lg mx-auto">
            Ringback is built specifically for plumbers, electricians, HVAC techs, and contractors — not generic chatbot software.
          </p>
        </div>

        <AnimatedSection>
          <div className="py-20 px-6 max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-[#0c4a6e] mb-6">The problem</h2>
            <p className="text-slate-600 leading-relaxed mb-6">
              Local tradespeople are busy. You're under a sink, on a roof, or driving between jobs. When your phone rings and you can't answer, that call — and the job behind it — is usually gone. The customer moves on to the next result on Google.
            </p>
            <p className="text-slate-600 leading-relaxed mb-6">
              The average missed call represents $800+ in lost revenue. If you're missing just one job a week, that's over $40,000 a year walking out the door.
            </p>

            <h2 className="text-2xl font-bold text-[#0c4a6e] mt-12 mb-6">Our mission</h2>
            <p className="text-slate-600 leading-relaxed mb-6">
              Every missed call is a missed job. We're here to fix that.
            </p>
            <p className="text-slate-600 leading-relaxed mb-6">
              Ringback texts back every missed caller in under 5 seconds, then uses AI to qualify the lead, answer common questions, and book the job — all while you're hands-deep in the work.
            </p>

            <h2 className="text-2xl font-bold text-[#0c4a6e] mt-12 mb-6">Why we're different</h2>
            <p className="text-slate-600 leading-relaxed mb-6">
              Generic chatbot tools are built for e-commerce or SaaS. They don't understand job estimates, dispatch windows, or what "emergency call-out" means. Ringback is purpose-built for local service businesses: it speaks the language your customers do.
            </p>

            <div className="bg-sky-50 rounded-2xl p-8 text-center mt-12 border border-sky-100">
              <p className="text-sky-600 font-bold text-lg mb-2">Join 100+ contractors on the waitlist</p>
              <p className="text-slate-500 text-sm">Free beta access, no credit card required.</p>
            </div>
          </div>
        </AnimatedSection>

        <div className="py-16 px-6 bg-[#0c4a6e] text-center">
          <h2 className="text-2xl font-bold text-white mb-3">Ready to stop missing jobs?</h2>
          <p className="text-sky-200 mb-8">Join the waitlist today.</p>
          <div className="max-w-lg mx-auto">
            <WaitlistForm buttonLabel="Join the Waitlist" darkMode />
          </div>
        </div>
      </main>
    </>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add app/about/page.tsx
git commit -m "feat: add /about page"
```

---

## Task 15: Contact page

**Files:**
- Create: `app/contact/page.tsx`

The form posts to Formspree using the `NEXT_PUBLIC_FORMSPREE_ENDPOINT` env var. If it's not set, the form shows a mailto fallback.

- [ ] **Step 1: Create `app/contact/page.tsx`**

```typescript
import Nav from '@/components/Nav'
import AnimatedSection from '@/components/AnimatedSection'

export default function ContactPage() {
  const formspreeId = process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT

  return (
    <>
      <Nav />
      <main>
        <div className="bg-sky-50 py-16 px-6 text-center border-b border-sky-100">
          <p className="text-sky-500 text-xs font-semibold tracking-widest uppercase mb-3">Contact</p>
          <h1 className="text-4xl font-bold text-[#0c4a6e] mb-3">Get in touch</h1>
          <p className="text-slate-500">We reply within 24 hours.</p>
        </div>

        <AnimatedSection>
          <div className="py-20 px-6 max-w-lg mx-auto">
            {formspreeId ? (
              <form
                action={`https://formspree.io/f/${formspreeId}`}
                method="POST"
                className="flex flex-col gap-4"
              >
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                  <input
                    id="name"
                    type="text"
                    name="name"
                    required
                    className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                  <input
                    id="email"
                    type="email"
                    name="email"
                    required
                    className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
                    placeholder="you@example.com"
                  />
                </div>
                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-slate-700 mb-1">Message</label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={5}
                    className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 resize-none"
                    placeholder="What's on your mind?"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-sky-500 hover:bg-sky-600 text-white font-semibold px-6 py-3 rounded-lg transition-colors"
                >
                  Send message
                </button>
              </form>
            ) : (
              <div className="text-center">
                <p className="text-slate-600 mb-4">Email us directly:</p>
                <a
                  href="mailto:hello@ringback.io"
                  className="text-sky-500 hover:text-sky-600 font-semibold text-lg"
                >
                  hello@ringback.io
                </a>
              </div>
            )}
          </div>
        </AnimatedSection>
      </main>
    </>
  )
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add app/contact/page.tsx
git commit -m "feat: add /contact page"
```

---

## Task 16: Admin panel page + CSV export route

**Files:**
- Create: `app/admin/page.tsx`
- Create: `app/api/admin/export/route.ts`
- Create: `app/api/admin/__tests__/export.test.ts`

- [ ] **Step 1: Write the failing test for the CSV route**

Create `app/api/admin/__tests__/export.test.ts`:

```typescript
/**
 * @jest-environment node
 */

jest.mock('@/lib/supabase', () => ({
  supabase: { from: jest.fn() },
}))

import { supabase } from '@/lib/supabase'
import { GET } from '../export/route'
import { NextRequest } from 'next/server'

const mockOrder = jest.fn()
const mockSelect = jest.fn()

const MOCK_ROWS = [
  { name: 'Mike Torres', email: 'mike@example.com', phone: '555-0100', created_at: '2026-06-14T14:00:00.000Z' },
  { name: 'Dave K', email: 'dave@example.com', phone: '555-0200', created_at: '2026-06-13T10:00:00.000Z' },
]

describe('GET /api/admin/export', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockOrder.mockResolvedValue({ data: MOCK_ROWS, error: null })
    mockSelect.mockReturnValue({ order: mockOrder })
    ;(supabase.from as jest.Mock).mockReturnValue({ select: mockSelect })
  })

  it('returns a CSV file with the correct content-type header', async () => {
    const req = new NextRequest('http://localhost/api/admin/export')
    const res = await GET(req)
    expect(res.headers.get('content-type')).toContain('text/csv')
  })

  it('includes a content-disposition attachment header with a dated filename', async () => {
    const req = new NextRequest('http://localhost/api/admin/export')
    const res = await GET(req)
    const disposition = res.headers.get('content-disposition') ?? ''
    expect(disposition).toContain('attachment')
    expect(disposition).toMatch(/ringback-waitlist-\d{4}-\d{2}-\d{2}\.csv/)
  })

  it('includes CSV header row and data rows', async () => {
    const req = new NextRequest('http://localhost/api/admin/export')
    const res = await GET(req)
    const text = await res.text()
    expect(text).toContain('Name,Email,Phone,Signed Up')
    expect(text).toContain('Mike Torres')
    expect(text).toContain('mike@example.com')
    expect(text).toContain('Dave K')
  })

  it('returns 500 when Supabase query fails', async () => {
    mockOrder.mockResolvedValueOnce({ data: null, error: { message: 'DB error' } })
    const req = new NextRequest('http://localhost/api/admin/export')
    const res = await GET(req)
    expect(res.status).toBe(500)
  })
})
```

- [ ] **Step 2: Run — expect failure**

```bash
npm test -- app/api/admin/__tests__/export.test.ts
```

Expected: FAIL — `Cannot find module '../export/route'`.

- [ ] **Step 3: Create `app/api/admin/export/route.ts`**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

interface SignupRow {
  name: string
  email: string
  phone: string
  created_at: string
}

export async function GET(_req: NextRequest): Promise<NextResponse> {
  const { data, error } = await supabase
    .from('waitlist_signups')
    .select('name, email, phone, created_at')
    .order('created_at', { ascending: false })

  if (error || !data) {
    console.error('[admin/export] Supabase error:', error)
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 })
  }

  const rows = data as SignupRow[]
  const date = new Date().toISOString().slice(0, 10)

  const csvLines = [
    'Name,Email,Phone,Signed Up',
    ...rows.map((r) =>
      [r.name, r.email, r.phone, r.created_at]
        .map((v) => `"${(v ?? '').replace(/"/g, '""')}"`)
        .join(',')
    ),
  ]
  const csv = csvLines.join('\n')

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="ringback-waitlist-${date}.csv"`,
    },
  })
}
```

- [ ] **Step 4: Run CSV export tests — expect pass**

```bash
npm test -- app/api/admin/__tests__/export.test.ts
```

Expected: PASS — 4 tests passing.

- [ ] **Step 5: Create `app/admin/page.tsx`**

```typescript
import { supabase } from '@/lib/supabase'
import Link from 'next/link'

interface SignupRow {
  id: string
  name: string
  email: string
  phone: string
  created_at: string
}

async function getStats(rows: SignupRow[]) {
  const now = new Date()
  const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const weekStart = dayStart - 6 * 24 * 60 * 60 * 1000

  return {
    total: rows.length,
    thisWeek: rows.filter((r) => new Date(r.created_at).getTime() >= weekStart).length,
    today: rows.filter((r) => new Date(r.created_at).getTime() >= dayStart).length,
  }
}

export default async function AdminPage() {
  const { data, error } = await supabase
    .from('waitlist_signups')
    .select('id, name, email, phone, created_at')
    .order('created_at', { ascending: false })

  if (error || !data) {
    return (
      <div className="p-8 text-red-600">
        Failed to load data: {error?.message ?? 'unknown error'}
      </div>
    )
  }

  const rows = data as SignupRow[]
  const stats = await getStats(rows)

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-[#0c4a6e] px-8 py-4 flex justify-between items-center">
        <span className="text-sky-300 font-bold">Ringback Admin</span>
        <span className="text-sky-400 text-sm">Waitlist Dashboard</span>
      </div>

      <div className="p-8 max-w-5xl mx-auto">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Total signups', value: stats.total },
            { label: 'This week', value: stats.thisWeek },
            { label: 'Today', value: stats.today },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-xl p-6 border border-slate-100">
              <p className="text-slate-400 text-sm mb-1">{s.label}</p>
              <p className="text-3xl font-bold text-[#0c4a6e]">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Table header */}
        <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
          <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100">
            <h2 className="font-semibold text-slate-800">Signups</h2>
            <Link
              href="/api/admin/export"
              className="text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg transition-colors"
            >
              Download CSV
            </Link>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-slate-400 text-xs">
                <th className="px-6 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Phone</th>
                <th className="px-6 py-3 font-medium">Signed up</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="px-6 py-3 text-slate-800">{r.name}</td>
                  <td className="px-4 py-3 text-slate-500">{r.email}</td>
                  <td className="px-4 py-3 text-slate-500">{r.phone}</td>
                  <td className="px-6 py-3 text-slate-400">
                    {new Date(r.created_at).toLocaleString('en-US', {
                      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
                    })}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-slate-400">
                    No signups yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 6: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 7: Run all tests**

```bash
npm test
```

Expected: all tests pass.

- [ ] **Step 8: Commit**

```bash
git add app/admin/page.tsx app/api/admin/export/route.ts app/api/admin/__tests__/export.test.ts
git commit -m "feat: add admin panel page and CSV export route"
```

---

## Task 17: Apply animations to homepage

Wrap homepage sections in `AnimatedSection` and replace static stat numbers with `CountUp`.

**Files:**
- Modify: `app/page.tsx`
- Modify: `components/SocialProof.tsx`

- [ ] **Step 1: Update `app/page.tsx`**

```typescript
import Nav from '@/components/Nav'
import Hero from '@/components/Hero'
import Problem from '@/components/Problem'
import HowItWorks from '@/components/HowItWorks'
import SocialProof from '@/components/SocialProof'
import FooterCta from '@/components/FooterCta'
import AnimatedSection from '@/components/AnimatedSection'

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <AnimatedSection delay={0.1}>
          <Problem />
        </AnimatedSection>
        <AnimatedSection delay={0.1}>
          <HowItWorks />
        </AnimatedSection>
        <AnimatedSection delay={0.1}>
          <SocialProof />
        </AnimatedSection>
      </main>
      <FooterCta />
    </>
  )
}
```

- [ ] **Step 2: Replace `components/Problem.tsx` to use CountUp for the three stat numbers**

The current file uses a static string array for `62%`, `$800+`, and `5 min`. Replace the entire file with:

```typescript
import CountUp from '@/components/CountUp'

export default function Problem() {
  return (
    <section className="bg-white py-20 px-6">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-3xl font-bold text-[#0c4a6e] mb-3">
          Every missed call is a missed job.
        </h2>
        <p className="text-slate-500 mb-12">
          62% of callers won&apos;t leave a voicemail. They call your competitor instead.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-red-50 border border-red-100 rounded-xl p-8">
            <div className="text-4xl font-extrabold text-red-600 mb-2">
              <CountUp to={62} suffix="%" />
            </div>
            <div className="text-slate-500 text-sm">of missed callers never call back</div>
          </div>
          <div className="bg-red-50 border border-red-100 rounded-xl p-8">
            <div className="text-4xl font-extrabold text-red-600 mb-2">
              $<CountUp to={800} suffix="+" />
            </div>
            <div className="text-slate-500 text-sm">avg value of a lost service job</div>
          </div>
          <div className="bg-red-50 border border-red-100 rounded-xl p-8">
            <div className="text-4xl font-extrabold text-red-600 mb-2">
              <CountUp to={5} suffix=" min" />
            </div>
            <div className="text-slate-500 text-sm">is all it takes to lose them to a competitor</div>
          </div>
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 4: Run all tests**

```bash
npm test
```

Expected: all tests pass. (The existing Problem/SocialProof tests, if any, still pass since CountUp renders its final value immediately in the test mock.)

- [ ] **Step 5: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add app/page.tsx components/Problem.tsx components/SocialProof.tsx
git commit -m "feat: apply AnimatedSection and CountUp animations to homepage"
```

---

## Task 18: Final check and build

- [ ] **Step 1: Run the full test suite**

```bash
npm test
```

Expected: all tests pass. Count should be greater than 13 (the Phase 1 baseline). Zero failures.

- [ ] **Step 2: TypeScript full check**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Production build**

```bash
npm run build
```

Expected: build completes without errors. Pages listed should include `/`, `/pricing`, `/how-it-works`, `/faq`, `/about`, `/contact`, `/admin`.

- [ ] **Step 4: Verify the Supabase setup instructions are in place**

Confirm the following `AGENTS.md`-style note is somewhere visible (e.g., in README.md or a new `docs/setup.md`) so the next person deploying knows the env vars needed:

```
SUPABASE_URL=...
SUPABASE_SERVICE_KEY=...
RESEND_API_KEY=...
FROM_EMAIL=hello@ringback.io         (optional, falls back to onboarding@resend.dev)
ADMIN_PASSWORD=...
NEXT_PUBLIC_FORMSPREE_ENDPOINT=...   (optional, contact form falls back to mailto)
```

Add these to the project README.md under a "## Environment Variables" section if they're not already there.

- [ ] **Step 5: Commit**

```bash
git add README.md  # or docs/setup.md if you created a new file
git commit -m "docs: document Phase 2 environment variables"
```

- [ ] **Step 6: Tag the Phase 2 completion**

```bash
git tag phase2-complete
```

---

## Deployment Checklist (manual — not in tests)

After pushing to GitHub:

1. Go to Vercel dashboard → Project → Settings → Environment Variables
2. Add all six variables listed in Task 18 Step 4
3. **Supabase setup:** Go to [supabase.com](https://supabase.com), create a free project, open the SQL Editor, and run:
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
4. **Resend setup:** Go to [resend.com](https://resend.com), create a free account, generate an API key, add it as `RESEND_API_KEY`
5. **Formspree setup (optional):** Go to [formspree.io](https://formspree.io), create a free form, copy the ID (e.g., `xpwzgkqr`), add as `NEXT_PUBLIC_FORMSPREE_ENDPOINT`
6. **Admin password:** Set `ADMIN_PASSWORD` to something strong — this is the only thing protecting the admin panel
7. Trigger a Vercel redeploy (push a commit or click "Redeploy" in the dashboard)
8. Visit `/admin` — your browser will prompt for a username (anything) and the password you set
