import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^\+?[\d\s\-().]{7,15}$/
const RATE_LIMIT_MS = 60 * 60 * 1000

export const rateLimit = new Map<string, number>()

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
