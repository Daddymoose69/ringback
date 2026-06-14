import Nav from '@/components/Nav'
import AnimatedSection from '@/components/AnimatedSection'
import Link from 'next/link'

export const metadata = {
  title: 'Pricing - Ringback',
  description: 'Simple pricing for AI-powered text-back. $79/month. Cancel anytime.',
}

export default function PricingPage() {
  const features = [
    'Text-back in under 5 seconds',
    'AI books appointments 24/7',
    'Unlimited text messages',
    'Google Calendar integration',
    'Custom greeting messages',
    'Smart follow-up sequences',
    'Lead qualification AI',
    'Real-time job notifications',
    'Analytics dashboard',
    'Custom business hours',
    'Multi-timezone support',
    'Priority support',
    'Call transcript summaries',
    'Spam call filtering',
  ]

  const comparisonOptions = [
    { label: 'Hiring a receptionist', price: '$3,000–$4,500/mo', color: 'bg-red-50', highlight: false },
    { label: 'Missing 1 job/week', price: '$3,200+/mo lost', color: 'bg-red-50', highlight: false },
    { label: 'Ringback', price: '$79/mo', color: 'bg-green-50', highlight: true },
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
                PRICING
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
                Simple pricing. No surprises.
              </h1>
              <p className="text-lg text-slate-600 mb-2">
                One plan. Everything included. Cancel anytime.
              </p>
            </div>
          </section>
        </AnimatedSection>

        {/* Pro Plan Card */}
        <AnimatedSection delay={0.2}>
          <section className="py-16 px-6">
            <div className="max-w-2xl mx-auto">
              <div className="relative border-2 border-sky-500 rounded-2xl p-8 bg-white">
                {/* MOST POPULAR badge */}
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <div className="bg-sky-500 text-white px-4 py-1 rounded-full text-sm font-bold">
                    MOST POPULAR
                  </div>
                </div>

                {/* Price */}
                <div className="text-center mb-6">
                  <div className="text-5xl font-bold text-slate-900 mb-2">
                    $79<span className="text-2xl text-slate-600">/mo</span>
                  </div>
                  <p className="text-slate-600 text-sm">
                    Cancel anytime · No setup fees
                  </p>
                </div>

                {/* Features Grid */}
                <div className="grid grid-cols-2 gap-4 mb-8">
                  {features.map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <span className="text-sky-500 font-bold text-lg flex-shrink-0 mt-0.5">✓</span>
                      <span className="text-slate-700 text-sm">{feature}</span>
                    </div>
                  ))}
                </div>

                {/* CTA Button */}
                <Link
                  href="/#waitlist"
                  className="block w-full bg-sky-500 text-white font-bold py-3 px-6 rounded-lg hover:bg-sky-600 transition-colors text-center"
                >
                  Join the Waitlist — Free Beta Access
                </Link>
              </div>
            </div>
          </section>
        </AnimatedSection>

        {/* Guarantee Bar */}
        <AnimatedSection delay={0.3}>
          <section className="bg-green-50 py-6 px-6">
            <div className="max-w-4xl mx-auto text-center text-slate-700 text-sm md:text-base">
              <p>
                ✓ 30-day money-back guarantee · ✓ No credit card to join waitlist · ✓ Lock in beta pricing forever
              </p>
            </div>
          </section>
        </AnimatedSection>

        {/* Comparison Section */}
        <AnimatedSection delay={0.4}>
          <section className="py-16 px-6">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold text-center text-slate-900 mb-12">
                How we compare
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {comparisonOptions.map((option, idx) => (
                  <div
                    key={idx}
                    className={`${option.color} rounded-lg p-8 text-center ${
                      option.highlight ? 'ring-2 ring-green-500' : ''
                    }`}
                  >
                    <h3 className="text-lg font-bold text-slate-900 mb-4">
                      {option.label}
                    </h3>
                    <p className={`text-2xl font-bold ${
                      option.highlight ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {option.price}
                    </p>
                  </div>
                ))}
              </div>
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
