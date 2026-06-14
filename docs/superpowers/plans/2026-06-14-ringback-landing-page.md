# Ringback Landing Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and deploy a Next.js 14 waitlist landing page for Ringback — a missed-call text-back + AI booking SaaS for local service businesses.

**Architecture:** Single `page.tsx` that composes six section components (Nav, Hero, Problem, HowItWorks, SocialProof, FooterCta). A reusable `WaitlistForm` client component posts email + phone to `/api/waitlist`, which validates, rate-limits, and appends to a JSON file (`/tmp/waitlist.json` in production, `waitlist.json` locally). Vercel hosts the whole thing for free.

**Tech Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Jest + React Testing Library, Vercel

---

## File Map

| File | Role |
|---|---|
| `app/layout.tsx` | Root layout — Inter font, `<html>/<body>`, page metadata |
| `app/page.tsx` | Landing page — composes all section components |
| `app/globals.css` | Tailwind directives |
| `app/api/waitlist/route.ts` | POST handler — validates, rate-limits, writes to JSON file |
| `components/WaitlistForm.tsx` | Reusable form — email + phone, all four states |
| `components/Nav.tsx` | Sticky nav with logo and "Join Waitlist" anchor |
| `components/Hero.tsx` | Hero section — badge, headline, subheadline, WaitlistForm |
| `components/Problem.tsx` | Three red stat cards |
| `components/HowItWorks.tsx` | Three numbered steps |
| `components/SocialProof.tsx` | Two testimonial cards |
| `components/FooterCta.tsx` | Dark footer — headline, WaitlistForm, copyright |
| `components/__tests__/WaitlistForm.test.tsx` | WaitlistForm unit tests |
| `app/api/waitlist/__tests__/route.test.ts` | API route unit tests |
| `jest.config.ts` | Jest config for Next.js + jsdom |
| `jest.setup.ts` | `@testing-library/jest-dom` import |

---

## Task 1: Bootstrap Next.js project & testing infrastructure

**Files:**
- Create: `jest.config.ts`
- Create: `jest.setup.ts`
- Modify: `package.json` (add test script + dev dependencies)

- [ ] **Step 1: Scaffold the project**

Run inside `C:\Users\kearn\missed-call-textback` (the directory already exists):

```bash
npx create-next-app@latest . --typescript --tailwind --app --no-src-dir --eslint
```

When prompted: accept all defaults. This will create `app/`, `components/` (empty), `tailwind.config.ts`, `next.config.ts`, `tsconfig.json`. The `@/*` path alias is kept (omitting `--no-import-alias`) so that `import Nav from '@/components/Nav'` works in `page.tsx`.

- [ ] **Step 2: Install testing dependencies**

```bash
npm install --save-dev jest jest-environment-jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event @types/jest ts-jest
```

- [ ] **Step 3: Create `jest.config.ts`**

```typescript
import type { Config } from 'jest'
import nextJest from 'next/jest.js'

const createJestConfig = nextJest({ dir: './' })

const config: Config = {
  coverageProvider: 'v8',
  testEnvironment: 'jsdom',
  setupFilesAfterFramework: ['<rootDir>/jest.setup.ts'],
}

export default createJestConfig(config)
```

- [ ] **Step 4: Create `jest.setup.ts`**

```typescript
import '@testing-library/jest-dom'
```

- [ ] **Step 5: Add test script to `package.json`**

In `package.json`, add to the `"scripts"` section:

```json
"test": "jest",
"test:watch": "jest --watch"
```

- [ ] **Step 6: Verify test runner works**

```bash
npx jest --passWithNoTests
```

Expected output:
```
No tests found, exiting with code 0
```

- [ ] **Step 7: Commit**

```bash
git add .
git commit -m "chore: bootstrap Next.js 14 project with Jest + RTL"
```

---

## Task 2: WaitlistForm component (TDD)

**Files:**
- Create: `components/__tests__/WaitlistForm.test.tsx`
- Create: `components/WaitlistForm.tsx`

- [ ] **Step 1: Create `components/__tests__/` directory and write failing tests**

Create `components/__tests__/WaitlistForm.test.tsx`:

```typescript
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import WaitlistForm from '../WaitlistForm'

const mockFetch = jest.fn()
global.fetch = mockFetch

describe('WaitlistForm', () => {
  beforeEach(() => {
    mockFetch.mockClear()
  })

  it('renders email input, phone input, and submit button', () => {
    render(<WaitlistForm buttonLabel="Get Early Access" />)
    expect(screen.getByPlaceholderText('Email address')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Phone number')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Get Early Access' })).toBeInTheDocument()
  })

  it('disables inputs and button while submitting', async () => {
    let resolve: (v: unknown) => void
    mockFetch.mockImplementationOnce(() => new Promise((r) => { resolve = r }))

    render(<WaitlistForm buttonLabel="Get Early Access" />)
    fireEvent.change(screen.getByPlaceholderText('Email address'), {
      target: { value: 'test@example.com' },
    })
    fireEvent.change(screen.getByPlaceholderText('Phone number'), {
      target: { value: '+15551234567' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Get Early Access' }))

    expect(screen.getByPlaceholderText('Email address')).toBeDisabled()
    expect(screen.getByPlaceholderText('Phone number')).toBeDisabled()
    expect(screen.getByRole('button')).toBeDisabled()

    resolve!({ ok: true, json: async () => ({ success: true }) })
  })

  it('replaces form with success message after successful submit', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true }),
    })
    render(<WaitlistForm buttonLabel="Get Early Access" />)
    fireEvent.change(screen.getByPlaceholderText('Email address'), {
      target: { value: 'test@example.com' },
    })
    fireEvent.change(screen.getByPlaceholderText('Phone number'), {
      target: { value: '+15551234567' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Get Early Access' }))

    await waitFor(() =>
      expect(screen.getByText(/you're on the list/i)).toBeInTheDocument()
    )
    expect(screen.queryByPlaceholderText('Email address')).not.toBeInTheDocument()
  })

  it('shows error message when API returns non-ok response', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: 'Server error' }),
    })
    render(<WaitlistForm buttonLabel="Get Early Access" />)
    fireEvent.change(screen.getByPlaceholderText('Email address'), {
      target: { value: 'test@example.com' },
    })
    fireEvent.change(screen.getByPlaceholderText('Phone number'), {
      target: { value: '+15551234567' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Get Early Access' }))

    await waitFor(() =>
      expect(screen.getByText(/something went wrong/i)).toBeInTheDocument()
    )
  })

  it('shows error message when fetch throws', async () => {
    mockFetch.mockRejectedValueOnce(new Error('Network failure'))
    render(<WaitlistForm buttonLabel="Get Early Access" />)
    fireEvent.change(screen.getByPlaceholderText('Email address'), {
      target: { value: 'test@example.com' },
    })
    fireEvent.change(screen.getByPlaceholderText('Phone number'), {
      target: { value: '+15551234567' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Get Early Access' }))

    await waitFor(() =>
      expect(screen.getByText(/something went wrong/i)).toBeInTheDocument()
    )
  })
})
```

- [ ] **Step 2: Run tests — verify they fail**

```bash
npx jest WaitlistForm --no-coverage
```

Expected: `Cannot find module '../WaitlistForm'`

- [ ] **Step 3: Create `components/WaitlistForm.tsx`**

```typescript
'use client'

import { useState } from 'react'

interface WaitlistFormProps {
  buttonLabel: string
  darkMode?: boolean
}

const PHONE_RE = /^\+?[\d\s\-().]{7,15}$/

export default function WaitlistForm({ buttonLabel, darkMode = false }: WaitlistFormProps) {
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
        body: JSON.stringify({ email, phone }),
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
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="email"
          required
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={status === 'loading'}
          className={inputStyle}
        />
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

- [ ] **Step 4: Run tests — verify they pass**

```bash
npx jest WaitlistForm --no-coverage
```

Expected:
```
PASS components/__tests__/WaitlistForm.test.tsx
  WaitlistForm
    ✓ renders email input, phone input, and submit button
    ✓ disables inputs and button while submitting
    ✓ replaces form with success message after successful submit
    ✓ shows error message when API returns non-ok response
    ✓ shows error message when fetch throws
```

- [ ] **Step 5: Commit**

```bash
git add components/
git commit -m "feat: add WaitlistForm component with loading/success/error states"
```

---

## Task 3: POST /api/waitlist route (TDD)

**Files:**
- Create: `app/api/waitlist/__tests__/route.test.ts`
- Create: `app/api/waitlist/route.ts`

- [ ] **Step 1: Write failing tests**

Create `app/api/waitlist/__tests__/route.test.ts`:

```typescript
/**
 * @jest-environment node
 */
import { POST } from '../route'
import { NextRequest } from 'next/server'
import fs from 'fs'

jest.mock('fs')
const mockFs = fs as jest.Mocked<typeof fs>

function makeRequest(body: object, ip = '1.2.3.4') {
  return new NextRequest('http://localhost/api/waitlist', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
    body: JSON.stringify(body),
  })
}

describe('POST /api/waitlist', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockFs.existsSync.mockReturnValue(false)
    mockFs.readFileSync.mockReturnValue(JSON.stringify({ signups: [] }))
    mockFs.writeFileSync.mockImplementation(() => undefined)
    mockFs.renameSync.mockImplementation(() => undefined)
  })

  it('returns 400 when email is missing', async () => {
    const res = await POST(makeRequest({ phone: '+15551234567' }))
    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.error).toMatch(/email/i)
  })

  it('returns 400 when email is invalid', async () => {
    const res = await POST(makeRequest({ email: 'not-an-email', phone: '+15551234567' }))
    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.error).toMatch(/email/i)
  })

  it('returns 400 when phone is missing', async () => {
    const res = await POST(makeRequest({ email: 'test@example.com' }))
    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.error).toMatch(/phone/i)
  })

  it('returns 400 when phone is invalid', async () => {
    const res = await POST(makeRequest({ email: 'test@example.com', phone: 'abc' }))
    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.error).toMatch(/phone/i)
  })

  it('returns 200 and writes signup for valid input', async () => {
    mockFs.existsSync.mockReturnValue(true)
    mockFs.readFileSync.mockReturnValue(JSON.stringify({ signups: [] }))

    const res = await POST(makeRequest({ email: 'test@example.com', phone: '+15551234567' }))
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.success).toBe(true)

    expect(mockFs.writeFileSync).toHaveBeenCalledTimes(1)
    const writtenData = JSON.parse(
      (mockFs.writeFileSync as jest.Mock).mock.calls[0][1] as string
    )
    expect(writtenData.signups).toHaveLength(1)
    expect(writtenData.signups[0].email).toBe('test@example.com')
    expect(writtenData.signups[0].phone).toBe('+15551234567')
    expect(writtenData.signups[0].createdAt).toBeDefined()
    expect(mockFs.renameSync).toHaveBeenCalledTimes(1)
  })

  it('appends to existing signups when file already has entries', async () => {
    mockFs.existsSync.mockReturnValue(true)
    mockFs.readFileSync.mockReturnValue(
      JSON.stringify({
        signups: [{ email: 'existing@example.com', phone: '+10000000000', createdAt: '2026-01-01' }],
      })
    )

    await POST(makeRequest({ email: 'new@example.com', phone: '+15551234567' }))
    const writtenData = JSON.parse(
      (mockFs.writeFileSync as jest.Mock).mock.calls[0][1] as string
    )
    expect(writtenData.signups).toHaveLength(2)
  })

  it('returns 429 on second submission from same IP within an hour', async () => {
    mockFs.existsSync.mockReturnValue(true)
    mockFs.readFileSync.mockReturnValue(JSON.stringify({ signups: [] }))

    const ip = '99.99.99.99'
    await POST(makeRequest({ email: 'a@example.com', phone: '+15551111111' }, ip))
    const res = await POST(makeRequest({ email: 'b@example.com', phone: '+15552222222' }, ip))
    expect(res.status).toBe(429)
    const body = await res.json()
    expect(body.error).toMatch(/too many/i)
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

- [ ] **Step 2: Run tests — verify they fail**

```bash
npx jest route.test --no-coverage
```

Expected: `Cannot find module '../route'`

- [ ] **Step 3: Create `app/api/waitlist/route.ts`**

```typescript
import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^\+?[\d\s\-().]{7,15}$/
const RATE_LIMIT_MS = 60 * 60 * 1000

const rateLimit = new Map<string, number>()

function waitlistDir() {
  return process.env.NODE_ENV === 'production' ? '/tmp' : process.cwd()
}

function waitlistPath() {
  return path.join(waitlistDir(), 'waitlist.json')
}

function waitlistTmpPath() {
  return path.join(waitlistDir(), 'waitlist.tmp.json')
}

interface WaitlistData {
  signups: Array<{ email: string; phone: string; createdAt: string }>
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const ip = req.headers.get('x-forwarded-for') ?? 'unknown'

  const lastSubmit = rateLimit.get(ip)
  if (lastSubmit !== undefined && Date.now() - lastSubmit < RATE_LIMIT_MS) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  let email: string
  let phone: string
  try {
    const body = await req.json()
    email = (body.email ?? '').trim()
    phone = (body.phone ?? '').trim()
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  if (!email || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: 'Valid email is required' }, { status: 400 })
  }
  if (!phone || !PHONE_RE.test(phone)) {
    return NextResponse.json({ error: 'Valid phone number is required' }, { status: 400 })
  }

  try {
    const filePath = waitlistPath()
    const tmpPath = waitlistTmpPath()

    let data: WaitlistData = { signups: [] }
    if (fs.existsSync(filePath)) {
      data = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as WaitlistData
    }

    data.signups.push({ email, phone, createdAt: new Date().toISOString() })
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8')
    fs.renameSync(tmpPath, filePath)

    rateLimit.set(ip, Date.now())
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Failed to save signup' }, { status: 500 })
  }
}
```

- [ ] **Step 4: Run tests — verify they pass**

```bash
npx jest route.test --no-coverage
```

Expected:
```
PASS app/api/waitlist/__tests__/route.test.ts
  POST /api/waitlist
    ✓ returns 400 when email is missing
    ✓ returns 400 when email is invalid
    ✓ returns 400 when phone is missing
    ✓ returns 400 when phone is invalid
    ✓ returns 200 and writes signup for valid input
    ✓ appends to existing signups when file already has entries
    ✓ returns 429 on second submission from same IP within an hour
    ✓ returns 400 for malformed JSON body
```

- [ ] **Step 5: Run all tests**

```bash
npx jest --no-coverage
```

Expected: all 13 tests pass across both files.

- [ ] **Step 6: Commit**

```bash
git add app/api/
git commit -m "feat: add POST /api/waitlist with validation, rate limiting, atomic file write"
```

---

## Task 4: Nav component

**Files:**
- Create: `components/Nav.tsx`

- [ ] **Step 1: Create `components/Nav.tsx`**

```typescript
export default function Nav() {
  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-slate-100">
      <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
        <span className="text-sky-500 font-extrabold text-xl tracking-tight">Ringback</span>
        <a
          href="#cta"
          className="bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold px-5 py-2 rounded-lg transition-colors"
        >
          Join Waitlist
        </a>
      </div>
    </nav>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/Nav.tsx
git commit -m "feat: add Nav component"
```

---

## Task 5: Hero section

**Files:**
- Create: `components/Hero.tsx`

- [ ] **Step 1: Create `components/Hero.tsx`**

```typescript
import WaitlistForm from './WaitlistForm'

export default function Hero() {
  return (
    <section className="bg-[#f0f9ff] py-24 px-6">
      <div className="max-w-3xl mx-auto text-center">
        <span className="inline-block bg-sky-100 text-sky-700 text-xs font-semibold px-4 py-1.5 rounded-full mb-6 tracking-wide uppercase">
          AI-Powered Missed Call Recovery
        </span>
        <h1 className="text-5xl font-extrabold text-[#0c4a6e] leading-tight mb-5">
          Miss the call.
          <br />
          Book the job anyway.
        </h1>
        <p className="text-slate-500 text-lg mb-8 max-w-xl mx-auto">
          Ringback automatically texts back every missed call within seconds — then uses AI to
          schedule the appointment while you&apos;re on the job.
        </p>
        <div className="max-w-xl mx-auto mb-3">
          <WaitlistForm buttonLabel="Get Early Access" />
        </div>
        <p className="text-slate-400 text-sm">Free during beta · No credit card required</p>
      </div>
    </section>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/Hero.tsx
git commit -m "feat: add Hero section"
```

---

## Task 6: Problem section

**Files:**
- Create: `components/Problem.tsx`

- [ ] **Step 1: Create `components/Problem.tsx`**

```typescript
const stats = [
  { value: '62%', label: 'of missed callers never call back' },
  { value: '$800+', label: 'avg value of a lost service job' },
  { value: '5 min', label: 'is all it takes to lose them to a competitor' },
] as const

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
          {stats.map((stat) => (
            <div key={stat.value} className="bg-red-50 border border-red-100 rounded-xl p-8">
              <div className="text-4xl font-extrabold text-red-600 mb-2">{stat.value}</div>
              <div className="text-slate-500 text-sm">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/Problem.tsx
git commit -m "feat: add Problem section"
```

---

## Task 7: HowItWorks section

**Files:**
- Create: `components/HowItWorks.tsx`

- [ ] **Step 1: Create `components/HowItWorks.tsx`**

```typescript
const steps = [
  {
    number: '1',
    title: 'Call missed',
    description: "You're on a job or can't pick up. A call comes in.",
  },
  {
    number: '2',
    title: 'Auto text fires',
    description:
      'Ringback texts them within seconds: "Hey, sorry we missed you — want to book a time?"',
  },
  {
    number: '3',
    title: 'AI books the job',
    description:
      'Our AI handles the back-and-forth and locks in an appointment — no action needed from you.',
  },
] as const

export default function HowItWorks() {
  return (
    <section className="bg-slate-50 py-20 px-6">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-3xl font-bold text-[#0c4a6e] mb-3">How Ringback works</h2>
        <p className="text-slate-500 mb-12">Set it up once. It runs while you work.</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          {steps.map((step) => (
            <div key={step.number} className="flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-sky-500 rounded-full flex items-center justify-center text-white font-bold text-lg mb-4">
                {step.number}
              </div>
              <h3 className="font-semibold text-[#0c4a6e] mb-2">{step.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/HowItWorks.tsx
git commit -m "feat: add HowItWorks section"
```

---

## Task 8: SocialProof section

**Files:**
- Create: `components/SocialProof.tsx`

- [ ] **Step 1: Create `components/SocialProof.tsx`**

```typescript
const testimonials = [
  {
    quote: "Booked 3 jobs last week I would've lost. Pays for itself.",
    author: 'Mike T.',
    role: 'HVAC contractor',
  },
  {
    quote: 'I set it up in 10 minutes. Now it just runs. Customers love the fast response.',
    author: 'Sarah K.',
    role: 'Electrician',
  },
] as const

export default function SocialProof() {
  return (
    <section className="bg-white py-20 px-6">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-3xl font-bold text-[#0c4a6e] mb-12">
          Early users are already winning
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {testimonials.map((t) => (
            <div key={t.author} className="bg-sky-50 rounded-xl p-8 text-left">
              <div className="text-yellow-400 mb-4 text-lg">★★★★★</div>
              <p className="text-slate-700 mb-4 leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
              <p className="text-sky-600 font-semibold text-sm">
                — {t.author}, {t.role}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/SocialProof.tsx
git commit -m "feat: add SocialProof section"
```

---

## Task 9: FooterCta section

**Files:**
- Create: `components/FooterCta.tsx`

- [ ] **Step 1: Create `components/FooterCta.tsx`**

```typescript
import WaitlistForm from './WaitlistForm'

export default function FooterCta() {
  return (
    <section id="cta" className="bg-[#0c4a6e] py-20 px-6">
      <div className="max-w-2xl mx-auto text-center">
        <h2 className="text-3xl font-bold text-white mb-3">
          Start recovering missed calls today.
        </h2>
        <p className="text-sky-300 mb-8">Join the waitlist. Free during beta.</p>
        <div className="max-w-xl mx-auto mb-6">
          <WaitlistForm buttonLabel="Join Waitlist" darkMode />
        </div>
        <p className="text-sky-400/60 text-sm">© 2026 Ringback · No spam, ever.</p>
      </div>
    </section>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/FooterCta.tsx
git commit -m "feat: add FooterCta section"
```

---

## Task 10: Root layout, page composition, and .gitignore

**Files:**
- Modify: `app/layout.tsx`
- Modify: `app/page.tsx`
- Modify: `app/globals.css`
- Modify: `.gitignore`

- [ ] **Step 1: Replace `app/layout.tsx`**

```typescript
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Ringback — Miss the call. Book the job anyway.',
  description:
    'Ringback automatically texts back every missed call within seconds, then uses AI to book the appointment. Built for plumbers, HVAC, electricians, and contractors.',
  openGraph: {
    title: 'Ringback — Miss the call. Book the job anyway.',
    description:
      'AI-powered missed call recovery and appointment booking for local service businesses.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
```

- [ ] **Step 2: Replace `app/globals.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

html {
  scroll-behavior: smooth;
}
```

- [ ] **Step 3: Replace `app/page.tsx`**

```typescript
import Nav from '@/components/Nav'
import Hero from '@/components/Hero'
import Problem from '@/components/Problem'
import HowItWorks from '@/components/HowItWorks'
import SocialProof from '@/components/SocialProof'
import FooterCta from '@/components/FooterCta'

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Problem />
        <HowItWorks />
        <SocialProof />
      </main>
      <FooterCta />
    </>
  )
}
```

- [ ] **Step 4: Add `waitlist.json` to `.gitignore`**

Open `.gitignore` and add these lines at the bottom:

```
# Waitlist signups (written at runtime — do not commit)
waitlist.json
waitlist.tmp.json
```

- [ ] **Step 5: Commit**

```bash
git add app/ .gitignore
git commit -m "feat: compose landing page and configure root layout"
```

---

## Task 11: Local smoke test + Vercel deployment

**Files:** none (verification + deploy)

- [ ] **Step 1: Run full test suite**

```bash
npx jest --no-coverage
```

Expected: all 13 tests pass, 0 failures.

- [ ] **Step 2: Run TypeScript type check**

```bash
npx tsc --noEmit
```

Expected: no output (zero errors).

- [ ] **Step 3: Start dev server and manually verify**

```bash
npm run dev
```

Open `http://localhost:3000` in a browser and verify:
- Page loads with navy/sky-blue styling
- All 5 sections visible (Nav, Hero, Problem, HowItWorks, SocialProof, FooterCta)
- "Join Waitlist" in nav scrolls smoothly to footer form
- Submit the Hero form with `test@example.com` and `+15551234567`
- Success message appears: "You're on the list! We'll text you when we launch. 🎉"
- Check `waitlist.json` in project root — should contain the signup entry
- Submit a second time from the same browser session — should see "Something went wrong — try again" (rate limited)

Stop the dev server with `Ctrl+C`.

- [ ] **Step 4: Install Vercel CLI (if not already installed)**

```bash
npm install -g vercel
```

- [ ] **Step 5: Deploy to Vercel**

```bash
vercel --prod
```

When prompted:
- "Set up and deploy?" → Y
- "Which scope?" → your personal account
- "Link to existing project?" → N
- "Project name?" → `ringback`
- "In which directory is your code located?" → `./`

Vercel will build and deploy. Copy the production URL from the output (e.g. `https://ringback.vercel.app`).

- [ ] **Step 6: Smoke test the production URL**

Open the production URL in a browser and repeat the same checks as Step 3. Confirm the form submits successfully against the live URL.

- [ ] **Step 7: Final commit**

```bash
git add .
git commit -m "chore: verify deployment and finalize"
```
