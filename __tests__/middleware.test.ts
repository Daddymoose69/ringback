/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server'
import { middleware } from '../middleware'

function makeRequest(authHeader?: string): NextRequest {
  const headers: Record<string, string> = {}
  if (authHeader) headers['authorization'] = authHeader
  return new NextRequest('http://localhost/admin', { headers })
}

function basicAuth(username: string, password: string): string {
  return 'Basic ' + Buffer.from(`${username}:${password}`).toString('base64')
}

describe('middleware', () => {
  const originalPassword = process.env.ADMIN_PASSWORD

  beforeEach(() => {
    process.env.ADMIN_PASSWORD = 'secret123'
  })

  afterEach(() => {
    process.env.ADMIN_PASSWORD = originalPassword
  })

  it('returns 401 when no authorization header is present', async () => {
    const res = middleware(makeRequest())
    expect(res).toBeDefined()
    expect(res!.status).toBe(401)
    expect(res!.headers.get('WWW-Authenticate')).toContain('Basic')
  })

  it('returns 401 when password is wrong', async () => {
    const res = middleware(makeRequest(basicAuth('user', 'wrongpassword')))
    expect(res).toBeDefined()
    expect(res!.status).toBe(401)
  })

  it('returns undefined (pass-through) when password is correct', async () => {
    const res = middleware(makeRequest(basicAuth('user', 'secret123')))
    expect(res).toBeUndefined()
  })

  it('returns 401 when authorization header is malformed', async () => {
    const res = middleware(makeRequest('Basic !!!not-valid-base64!!!'))
    expect(res).toBeDefined()
    expect(res!.status).toBe(401)
  })
})
