import Nav from '@/components/Nav'
import AnimatedSection from '@/components/AnimatedSection'
import WaitlistForm from '@/components/WaitlistForm'
import Link from 'next/link'

export const metadata = {
  title: 'About - Ringback',
  description: 'Learn why we built Ringback to help tradespeople never miss a job again.',
}

export default function AboutPage() {
  const differentiators = [
    'Made for plumbers, electricians, HVAC techs — not generic businesses',
    'Responds in 5 seconds, not 5 minutes',
    'AI that books jobs, not just collects email addresses',
  ]

  return (
    <>
      <Nav />
      <main>
        {/* Header Section */}
        <AnimatedSection delay={0.1}>
          <section className="bg-gradient-to-br from-sky-50 to-blue-100 py-12 px-6">
            <div className="max-w-4xl mx-auto text-center">
              <div className="inline-block bg-sky-100 text-sky-700 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide mb-4">
                ABOUT
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
                Built for the tradesperson on the job, not behind a desk.
              </h1>
            </div>
          </section>
        </AnimatedSection>

        {/* Founder Note Section */}
        <AnimatedSection delay={0.2}>
          <section className="py-16 px-6">
            <div className="max-w-3xl mx-auto">
              <h2 className="text-3xl font-bold text-slate-900 mb-8">
                Why I built Ringback
              </h2>
              <p className="text-lg text-slate-600 leading-relaxed">
                I kept hearing the same story from plumbers, electricians, and HVAC techs: they'd miss a call while under a sink or on a roof, and the customer would be gone by the time they called back. I built Ringback to fix that — so tradespeople can focus on the job, not the phone.
              </p>
            </div>
          </section>
        </AnimatedSection>

        {/* Mission Section */}
        <AnimatedSection delay={0.3}>
          <section className="bg-slate-900 text-white py-16 px-6">
            <div className="max-w-3xl mx-auto text-center">
              <blockquote className="text-3xl md:text-4xl font-bold leading-relaxed">
                Every missed call is a missed job. We're here to fix that.
              </blockquote>
            </div>
          </section>
        </AnimatedSection>

        {/* How We're Different Section */}
        <AnimatedSection delay={0.4}>
          <section className="py-16 px-6">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold text-slate-900 mb-12 text-center">
                Built for tradespeople, not chatbot fans
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {differentiators.map((diff, idx) => (
                  <div
                    key={idx}
                    className="bg-sky-50 rounded-lg p-8 border border-sky-100"
                  >
                    <div className="text-sky-500 text-3xl font-bold mb-4">✓</div>
                    <p className="text-slate-700 font-semibold text-base leading-relaxed">
                      {diff}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </AnimatedSection>

        {/* Social Proof Section */}
        <AnimatedSection delay={0.5}>
          <section className="bg-gradient-to-br from-sky-50 to-blue-50 py-16 px-6">
            <div className="max-w-3xl mx-auto text-center">
              <h2 className="text-3xl md:text-4xl font-bold text-sky-600 mb-2">
                Join 100+ contractors on the waitlist
              </h2>
              <p className="text-slate-600 text-lg">
                Trusted by tradespeople building their business
              </p>
            </div>
          </section>
        </AnimatedSection>

        {/* Bottom CTA Section */}
        <AnimatedSection delay={0.6}>
          <section className="py-16 px-6">
            <div className="max-w-2xl mx-auto">
              <h3 className="text-2xl font-bold text-slate-900 mb-8 text-center">
                Ready to never miss a job again?
              </h3>
              <WaitlistForm buttonLabel="Join the Waitlist" />
            </div>
          </section>
        </AnimatedSection>

        {/* Footer link */}
        <section className="py-8 px-6 text-center border-t border-slate-200">
          <Link href="/" className="text-sky-500 hover:text-sky-600 font-semibold">
            ← Back to Home
          </Link>
        </section>
      </main>
    </>
  )
}
