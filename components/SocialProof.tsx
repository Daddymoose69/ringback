const testimonials = [
  {
    quote: "Booked 3 jobs last week I would've lost. Pays for itself.",
    author: 'Mike T.',
    role: 'HVAC contractor',
  },
  {
    quote: 'I set it up in 10 minutes. Now it just runs. Customers love the fast response.',
    author: 'Sarah K.',
    role: 'Electrician',
  },
] as const

export default function SocialProof() {
  return (
    <section className="bg-white py-20 px-6">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-3xl font-bold text-[#0c4a6e] mb-12">
          Early users are already winning
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {testimonials.map((t) => (
            <div key={t.author} className="bg-sky-50 rounded-xl p-8 text-left">
              <div className="text-yellow-400 mb-4 text-lg">★★★★★</div>
              <p className="text-slate-700 mb-4 leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
              <p className="text-sky-600 font-semibold text-sm">
                — {t.author}, {t.role}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
