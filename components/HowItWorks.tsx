const steps = [
  {
    number: '1',
    title: 'Call missed',
    description: "You're on a job or can't pick up. A call comes in.",
  },
  {
    number: '2',
    title: 'Auto text fires',
    description:
      'Ringback texts them within seconds: "Hey, sorry we missed you — want to book a time?"',
  },
  {
    number: '3',
    title: 'AI books the job',
    description:
      'Our AI handles the back-and-forth and locks in an appointment — no action needed from you.',
  },
] as const

export default function HowItWorks() {
  return (
    <section className="bg-slate-50 py-20 px-6">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-3xl font-bold text-[#0c4a6e] mb-3">How Ringback works</h2>
        <p className="text-slate-500 mb-12">Set it up once. It runs while you work.</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          {steps.map((step) => (
            <div key={step.number} className="flex flex-col items-center text-center">
              <div className="w-12 h-12 bg-sky-500 rounded-full flex items-center justify-center text-white font-bold text-lg mb-4">
                {step.number}
              </div>
              <h3 className="font-semibold text-[#0c4a6e] mb-2">{step.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
