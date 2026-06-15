import CountUp from '@/components/CountUp'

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
          <div className="bg-red-50 border border-red-100 rounded-xl p-8">
            <div className="text-4xl font-extrabold text-red-600 mb-2">
              <CountUp to={62} suffix="%" />
            </div>
            <div className="text-slate-500 text-sm">of missed callers never call back</div>
          </div>
          <div className="bg-red-50 border border-red-100 rounded-xl p-8">
            <div className="text-4xl font-extrabold text-red-600 mb-2">
              $<CountUp to={800} suffix="+" />
            </div>
            <div className="text-slate-500 text-sm">avg value of a lost service job</div>
          </div>
          <div className="bg-red-50 border border-red-100 rounded-xl p-8">
            <div className="text-4xl font-extrabold text-red-600 mb-2">
              <CountUp to={5} suffix=" min" />
            </div>
            <div className="text-slate-500 text-sm">is all it takes to lose them to a competitor</div>
          </div>
        </div>
      </div>
    </section>
  )
}
