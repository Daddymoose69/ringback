/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server'
import { POST, rateLimit } from '../route'

jest.mock('@/lib/supabase', () => ({
  supabase: {
    from: jest.fn(),
  },
}))

jest.mock('@/lib/resend', () => ({
  sendWaitlistConfirmation: jest.fn(),
}))

import { supabase } from '@/lib/supabase'
import { sendWaitlistConfirmation } from '@/lib/resend'

const mockInsert = jest.fn()
const mockSelect = jest.fn()

beforeEach(() => {
  jest.resetAllMocks()
  rateLimit.clear()
  ;(supabase.from as jest.Mock).mockReturnValue({
    insert: mockInsert.mockReturnValue({
      select: mockSelect.mockResolvedValue({ data: [{ id: 'uuid-1' }], error: null }),
    }),
  })
})

function makeRequest(body: object, ip = '1.2.3.4'): NextRequest {
  return new NextRequest('http://localhost/api/waitlist', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
    body: JSON.stringify(body),
  })
}

describe('POST /api/waitlist', () => {
  it('returns 200 and inserts into Supabase on valid input', async () => {
    const res = await POST(makeRequest({ name: 'Alice', email: 'alice@example.com', phone: '555-1234' }))
    expect(res.status).toBe(200)
    expect(supabase.from).toHaveBeenCalledWith('waitlist_signups')
    expect(mockInsert).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Alice', email: 'alice@example.com', phone: '555-1234' })
    )
  })

  it('stores a hashed IP (not raw IP) in ip_hash', async () => {
    await POST(makeRequest({ name: 'Bob', email: 'bob@example.com', phone: '555-0001' }, '10.0.0.1'))
    const insertArg = mockInsert.mock.calls[0][0]
    expect(insertArg.ip_hash).toBeDefined()
    expect(insertArg.ip_hash).not.toBe('10.0.0.1')
    expect(insertArg.ip_hash).toMatch(/^[a-f0-9]{64}$/)  // SHA-256 hex
  })

  it('calls sendWaitlistConfirmation after insert', async () => {
    await POST(makeRequest({ name: 'Carol', email: 'carol@example.com', phone: '555-2222' }))
    expect(sendWaitlistConfirmation).toHaveBeenCalledWith('Carol', 'carol@example.com', '555-2222')
  })

  it('returns 400 when name is missing', async () => {
    const res = await POST(makeRequest({ email: 'e@x.com', phone: '555-0000' }))
    expect(res.status).toBe(400)
  })

  it('returns 400 when email is invalid', async () => {
    const res = await POST(makeRequest({ name: 'Dave', email: 'not-an-email', phone: '555-0000' }))
    expect(res.status).toBe(400)
  })

  it('returns 400 when phone is invalid', async () => {
    const res = await POST(makeRequest({ name: 'Eve', email: 'eve@x.com', phone: 'abc' }))
    expect(res.status).toBe(400)
  })

  it('returns 429 on rate limit (same IP within 1 hour)', async () => {
    await POST(makeRequest({ name: 'Fred', email: 'fred@x.com', phone: '555-0002' }, '9.9.9.9'))
    const res = await POST(makeRequest({ name: 'Fred2', email: 'fred2@x.com', phone: '555-0003' }, '9.9.9.9'))
    expect(res.status).toBe(429)
  })

  it('returns 409 when email already exists in Supabase', async () => {
    ;(supabase.from as jest.Mock).mockReturnValue({
      insert: mockInsert.mockReturnValue({
        select: mockSelect.mockResolvedValue({
          data: null,
          error: { code: '23505', message: 'duplicate key value' },
        }),
      }),
    })
    const res = await POST(makeRequest({ name: 'Gina', email: 'gina@x.com', phone: '555-9999' }))
    expect(res.status).toBe(409)
  })

  it('returns 500 when Supabase insert fails for other reasons', async () => {
    ;(supabase.from as jest.Mock).mockReturnValue({
      insert: mockInsert.mockReturnValue({
        select: mockSelect.mockResolvedValue({
          data: null,
          error: { code: 'OTHER', message: 'unexpected error' },
        }),
      }),
    })
    const res = await POST(makeRequest({ name: 'Hank', email: 'hank@x.com', phone: '555-8888' }))
    expect(res.status).toBe(500)
  })
})
