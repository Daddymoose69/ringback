import { NextRequest, NextResponse } from 'next/server'
import { createHash } from 'crypto'
import { supabase } from '@/lib/supabase'
import { sendWaitlistConfirmation } from '@/lib/resend'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^\+?[\d\s\-().]{7,15}$/
const RATE_LIMIT_MS = 60 * 60 * 1000

export const rateLimit = new Map<string, number>()

export async function POST(req: NextRequest): Promise<NextResponse> {
  let body: { name?: string; email?: string; phone?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const { name, email, phone } = body

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return NextResponse.json({ error: 'Name is required' }, { status: 400 })
  }
  if (!email || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: 'Valid email is required' }, { status: 400 })
  }
  if (!phone || !PHONE_RE.test(phone)) {
    return NextResponse.json({ error: 'Valid phone number is required' }, { status: 400 })
  }

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown'
  const ipHash = createHash('sha256').update(ip).digest('hex')

  const last = rateLimit.get(ipHash)
  if (last && Date.now() - last < RATE_LIMIT_MS) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }
  rateLimit.set(ipHash, Date.now())

  const { error } = await supabase
    .from('waitlist_signups')
    .insert({ name: name.trim(), email, phone, ip_hash: ipHash })
    .select()

  if (error) {
    if (error.code === '23505') {
      return NextResponse.json({ error: 'Email already on waitlist' }, { status: 409 })
    }
    console.error('[waitlist] Supabase insert error:', error)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }

  await sendWaitlistConfirmation(name.trim(), email, phone)

  return NextResponse.json({ success: true })
}
