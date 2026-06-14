/**
 * @jest-environment node
 */
import { POST, rateLimit } from '../route'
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
    rateLimit.clear()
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
