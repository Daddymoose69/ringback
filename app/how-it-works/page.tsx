import Nav from '@/components/Nav'
import AnimatedSection from '@/components/AnimatedSection'
import Link from 'next/link'

export const metadata = {
  title: 'How It Works - Ringback',
  description: 'From missed call to booked job in minutes. See how Ringback automates your customer responses.',
}

export default function HowItWorksPage() {
  return (
    <>
      <Nav />
      <main>
        {/* Header Section */}
        <AnimatedSection delay={0.1}>
          <section className="bg-gradient-to-br from-sky-50 to-blue-100 py-12 px-6">
            <div className="max-w-4xl mx-auto text-center">
              <div className="inline-block bg-sky-100 text-sky-700 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide mb-4">
                HOW IT WORKS
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
                From missed call to booked job in minutes
              </h1>
            </div>
          </section>
        </AnimatedSection>

        {/* Step 1: Miss the call */}
        <AnimatedSection delay={0.2}>
          <section className="py-16 px-6">
            <div className="max-w-4xl mx-auto">
              <div className="grid md:grid-cols-2 gap-12 items-center">
                <div>
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 bg-sky-500 text-white rounded-full flex items-center justify-center text-xl font-bold">
                      1
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900">Miss the call</h2>
                  </div>
                  <p className="text-lg text-slate-600">
                    A customer calls while you're on a job. Your phone rings and goes to voicemail. You miss it.
                  </p>
                </div>
                <div className="flex justify-center">
                  {/* Phone mockup - Missed call */}
                  <div className="w-48 bg-slate-800 rounded-3xl p-3 shadow-2xl border-4 border-slate-700">
                    <div className="bg-black rounded-2xl p-4 text-center">
                      <div className="text-slate-400 text-xs mb-8 tracking-wider">9:41</div>
                      <div className="mb-12">
                        <div className="text-4xl mb-4">☎️</div>
                        <div className="text-white text-sm font-semibold mb-2">Unknown Number</div>
                        <div className="text-slate-400 text-xs">Incoming Call</div>
                      </div>
                      <div className="flex justify-center gap-12">
                        <div className="text-red-500 text-2xl">✕</div>
                        <div className="text-green-500 text-2xl">✓</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </AnimatedSection>

        {/* Step 2: Ringback texts back */}
        <AnimatedSection delay={0.3}>
          <section className="py-16 px-6 bg-slate-50">
            <div className="max-w-4xl mx-auto">
              <div className="grid md:grid-cols-2 gap-12 items-center md:grid-flow-dense md:grid-cols-2">
                <div className="flex justify-center md:order-2">
                  {/* Phone mockup - SMS conversation */}
                  <div className="w-48 bg-slate-800 rounded-3xl p-3 shadow-2xl border-4 border-slate-700">
                    <div className="bg-white rounded-2xl p-3 text-xs text-slate-700 h-64 flex flex-col">
                      <div className="text-center text-slate-400 text-xs mb-3 font-semibold pb-2 border-b">
                        Ringback
                      </div>
                      <div className="flex-1 overflow-auto flex flex-col gap-3">
                        <div className="bg-blue-500 text-white rounded-lg p-2 ml-auto max-w-[70%] text-right">
                          Hello?
                        </div>
                        <div className="bg-slate-200 text-slate-900 rounded-lg p-2 mr-auto max-w-[70%]">
                          Hey, sorry I missed you! 🙏 How can I help?
                        </div>
                        <div className="bg-blue-500 text-white rounded-lg p-2 ml-auto max-w-[70%] text-right">
                          I need a plumber
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="md:order-1">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 bg-sky-500 text-white rounded-full flex items-center justify-center text-xl font-bold">
                      2
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900">Ringback texts back in 5 seconds</h2>
                  </div>
                  <p className="text-lg text-slate-600">
                    Ringback automatically sends a friendly text: "Hey, sorry I missed you! How can I help?" The customer replies like they'd text anyone.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </AnimatedSection>

        {/* Step 3: AI qualifies and books */}
        <AnimatedSection delay={0.4}>
          <section className="py-16 px-6">
            <div className="max-w-4xl mx-auto">
              <div className="grid md:grid-cols-2 gap-12 items-center">
                <div>
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 bg-sky-500 text-white rounded-full flex items-center justify-center text-xl font-bold">
                      3
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900">AI qualifies the lead and books the job</h2>
                  </div>
                  <p className="text-lg text-slate-600">
                    Ringback's AI asks the right questions (what's the issue? when are you free?), checks your Google Calendar, and books the appointment — all without you lifting a finger.
                  </p>
                </div>
                <div className="flex justify-center">
                  {/* Phone mockup - Calendar booking */}
                  <div className="w-48 bg-slate-800 rounded-3xl p-3 shadow-2xl border-4 border-slate-700">
                    <div className="bg-white rounded-2xl p-3 text-xs text-slate-700 h-64 flex flex-col">
                      <div className="text-center text-slate-400 text-xs mb-3 font-semibold pb-2 border-b">
                        Ringback
                      </div>
                      <div className="flex-1 overflow-auto flex flex-col gap-2">
                        <div className="bg-slate-200 text-slate-900 rounded-lg p-2 mr-auto max-w-[85%] text-xs">
                          How soon can we help?
                        </div>
                        <div className="bg-blue-500 text-white rounded-lg p-2 ml-auto max-w-[85%] text-right text-xs">
                          Tomorrow afternoon?
                        </div>
                        <div className="bg-green-100 text-green-900 rounded-lg p-2 mr-auto max-w-[85%] text-xs font-semibold border border-green-300">
                          ✓ Booked for 2pm tomorrow
                        </div>
                        <div className="bg-slate-200 text-slate-900 rounded-lg p-2 mr-auto max-w-[85%] text-xs">
                          We'll see you then!
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </AnimatedSection>

        {/* FAQ Teaser */}
        <AnimatedSection delay={0.5}>
          <section className="py-16 px-6 bg-slate-50">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold text-slate-900 mb-12 text-center">
                Questions?
              </h2>
              <div className="space-y-8">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">
                    Do I need to change my phone number?
                  </h3>
                  <p className="text-slate-600">
                    No. Ringback works with your existing number.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">
                    What if a customer texts back at 2am?
                  </h3>
                  <p className="text-slate-600">
                    Ringback handles it. You set your business hours.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">
                    How does the AI book appointments?
                  </h3>
                  <p className="text-slate-600">
                    It connects to your Google Calendar and proposes times via text.
                  </p>
                </div>
              </div>
              <div className="text-center mt-10">
                <Link href="/faq" className="text-sky-500 hover:text-sky-600 font-semibold">
                  See all FAQs →
                </Link>
              </div>
            </div>
          </section>
        </AnimatedSection>

        {/* Bottom CTA */}
        <AnimatedSection delay={0.6}>
          <section className="py-16 px-6">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-8">
                Ready to stop missing jobs?
              </h2>
              <Link
                href="/#waitlist"
                className="inline-block bg-sky-500 text-white font-bold py-3 px-8 rounded-lg hover:bg-sky-600 transition-colors text-lg"
              >
                Join the Waitlist — Free Beta Access
              </Link>
            </div>
          </section>
        </AnimatedSection>
      </main>
    </>
  )
}
