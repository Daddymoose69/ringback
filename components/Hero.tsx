import WaitlistForm from './WaitlistForm'

export default function Hero() {
  return (
    <section className="bg-[#f0f9ff] py-24 px-6">
      <div className="max-w-3xl mx-auto text-center">
        <span className="inline-block bg-sky-100 text-sky-700 text-xs font-semibold px-4 py-1.5 rounded-full mb-6 tracking-wide uppercase">
          AI-Powered Missed Call Recovery
        </span>
        <h1 className="text-5xl font-extrabold text-[#0c4a6e] leading-tight mb-5">
          Miss the call.
          <br />
          Book the job anyway.
        </h1>
        <p className="text-slate-500 text-lg mb-8 max-w-xl mx-auto">
          Ringback automatically texts back every missed call within seconds — then uses AI to
          schedule the appointment while you&apos;re on the job.
        </p>
        <div className="max-w-xl mx-auto mb-3">
          <WaitlistForm buttonLabel="Get Early Access" />
        </div>
        <p className="text-slate-400 text-sm">Free during beta · No credit card required</p>
      </div>
    </section>
  )
}
