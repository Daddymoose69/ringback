import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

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

  return new NextResponse(csvLines.join('\n'), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="ringback-waitlist-${date}.csv"`,
    },
  })
}
