import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import Nav from '@/components/Nav'

export const dynamic = 'force-dynamic'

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
    .limit(500)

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
        <span className="text-sky-300 font-bold text-lg">Ringback Admin</span>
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

        {/* Table */}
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
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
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
