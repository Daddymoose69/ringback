import Nav from '@/components/Nav'
import AnimatedSection from '@/components/AnimatedSection'
import FaqAccordion from '@/components/FaqAccordion'
import Link from 'next/link'

export const metadata = {
  title: 'FAQ - Ringback',
  description: 'Answers to your questions about Ringback, automated missed call responses, and AI-powered appointment booking.',
}

const faqs = [
  {
    question: 'Do I need to change my phone number?',
    answer: 'No. Ringback works with your existing number. Customers call you the same way they always have — Ringback just handles the missed ones.',
  },
  {
    question: 'What if a customer texts back at 2am?',
    answer: "Ringback handles it. You set your business hours in the dashboard. Outside those hours, AI collects the customer's info and schedules a callback for the morning.",
  },
  {
    question: 'How does the AI actually book appointments?',
    answer: "It connects to your Google Calendar, finds open slots, and proposes times to the customer via text. Once they confirm, the appointment is booked — no phone tag needed.",
  },
  {
    question: 'Does it work with any phone carrier?',
    answer: 'Yes. Ringback works regardless of your carrier — whether you use AT&T, Verizon, T-Mobile, or any other provider.',
  },
  {
    question: 'What happens when I answer the call?',
    answer: 'Nothing — Ringback only activates on missed calls. If you pick up, the call proceeds normally.',
  },
  {
    question: 'Can I customize the messages the AI sends?',
    answer: 'Yes. You can set a custom greeting and adjust the tone in your dashboard. Want it to sound more formal or casual? You decide.',
  },
  {
    question: 'Is there a limit to how many texts it can send?',
    answer: 'No. Unlimited messages are included in the Pro Plan. There are no per-message fees.',
  },
  {
    question: 'What if a customer calls from a landline?',
    answer: "Ringback detects landline calls and logs the missed call. If you've previously captured their email, it can send a follow-up email instead.",
  },
  {
    question: 'Can I cancel anytime?',
    answer: "Yes. No contracts, no cancellation fees. Cancel from your dashboard and you won't be charged again.",
  },
  {
    question: 'What does "beta pricing" mean?',
    answer: 'Early waitlist members lock in $79/mo forever — even when the price increases at public launch. The sooner you join, the more you save.',
  },
]

export default function FaqPage() {
  return (
    <>
      <Nav />
      <main>
        {/* Header Section */}
        <AnimatedSection delay={0.1}>
          <section className="bg-gradient-to-br from-sky-50 to-blue-100 py-12 px-6">
            <div className="max-w-4xl mx-auto text-center">
              <div className="inline-block bg-sky-100 text-sky-700 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide mb-4">
                FAQ
              </div>
              <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
                Got questions? We've got answers.
              </h1>
            </div>
          </section>
        </AnimatedSection>

        {/* FAQ Accordion Section */}
        <AnimatedSection delay={0.2}>
          <section className="py-16 px-6">
            <div className="max-w-3xl mx-auto">
              <FaqAccordion items={faqs} />
            </div>
          </section>
        </AnimatedSection>

        {/* Bottom CTA Section */}
        <AnimatedSection delay={0.3}>
          <section className="py-16 px-6 bg-slate-50">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-8">
                Still have questions?
              </h2>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  href="/contact"
                  className="inline-block text-sky-500 hover:text-sky-600 font-semibold py-3 px-8 border border-sky-500 rounded-lg hover:bg-sky-50 transition-colors"
                >
                  Contact Us
                </Link>
                <Link
                  href="/#waitlist"
                  className="inline-block bg-sky-500 text-white font-semibold py-3 px-8 rounded-lg hover:bg-sky-600 transition-colors"
                >
                  Join the Waitlist
                </Link>
              </div>
            </div>
          </section>
        </AnimatedSection>
      </main>
    </>
  )
}
