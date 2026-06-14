/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server'
import { GET } from '../export/route'

jest.mock('@/lib/supabase', () => ({
  supabase: {
    from: jest.fn(),
  },
}))

import { supabase } from '@/lib/supabase'

const mockOrder = jest.fn()
const mockSelect = jest.fn()

beforeEach(() => {
  jest.resetAllMocks()
  ;(supabase.from as jest.Mock).mockReturnValue({
    select: mockSelect.mockReturnValue({
      order: mockOrder,
    }),
  })
})

function makeRequest(): NextRequest {
  return new NextRequest('http://localhost/api/admin/export')
}

describe('GET /api/admin/export', () => {
  it('returns CSV content with correct headers', async () => {
    mockOrder.mockResolvedValue({
      data: [
        { name: 'Alice', email: 'alice@example.com', phone: '555-1234', created_at: '2024-01-15T10:30:00Z' },
      ],
      error: null,
    })
    const res = await GET(makeRequest())
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toContain('text/csv')
    expect(res.headers.get('content-disposition')).toContain('attachment')
    expect(res.headers.get('content-disposition')).toContain('ringback-waitlist-')
  })

  it('CSV body contains header row and data row', async () => {
    mockOrder.mockResolvedValue({
      data: [
        { name: 'Bob', email: 'bob@example.com', phone: '555-9999', created_at: '2024-02-01T08:00:00Z' },
      ],
      error: null,
    })
    const res = await GET(makeRequest())
    const text = await res.text()
    expect(text).toContain('Name,Email,Phone,Signed Up')
    expect(text).toContain('Bob')
    expect(text).toContain('bob@example.com')
  })

  it('escapes double quotes in CSV values', async () => {
    mockOrder.mockResolvedValue({
      data: [
        { name: 'Carol "C" Smith', email: 'carol@example.com', phone: '555-0000', created_at: '2024-03-01T00:00:00Z' },
      ],
      error: null,
    })
    const res = await GET(makeRequest())
    const text = await res.text()
    expect(text).toContain('Carol ""C"" Smith')
  })

  it('returns 500 when Supabase query fails', async () => {
    mockOrder.mockResolvedValue({
      data: null,
      error: { message: 'connection error' },
    })
    const res = await GET(makeRequest())
    expect(res.status).toBe(500)
  })
})
