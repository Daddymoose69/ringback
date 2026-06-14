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
