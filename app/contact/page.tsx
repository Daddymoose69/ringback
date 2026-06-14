'use client'
import Nav from '@/components/Nav'
import AnimatedSection from '@/components/AnimatedSection'

export default function ContactPage() {
  const formspreeEndpoint = process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT
  const formAction = formspreeEndpoint
    ? `https://formspree.io/f/${formspreeEndpoint}`
    : 'mailto:hello@ringback.io'

  return (
    <>
      <Nav />
      <main>
        {/* Header */}
        <section className="bg-gradient-to-br from-sky-50 to-blue-100 py-20 px-6 text-center">
          <div className="text-sky-500 text-xs font-bold uppercase tracking-widest mb-3">Contact</div>
          <h1 className="text-4xl font-extrabold text-[#0c4a6e] mb-4">Get in touch</h1>
          <p className="text-slate-500 max-w-md mx-auto">
            Have a question? We&apos;d love to hear from you.
          </p>
        </section>

        {/* Form */}
        <AnimatedSection delay={0.1}>
          <section className="py-16 px-6">
            <form
              action={formAction}
              method="POST"
              className="max-w-lg mx-auto space-y-5"
            >
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Name</label>
                <input
                  type="text"
                  name="name"
                  required
                  className="w-full border border-slate-200 rounded-lg px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  name="email"
                  required
                  className="w-full border border-slate-200 rounded-lg px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
                  placeholder="your@email.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Message</label>
                <textarea
                  name="message"
                  required
                  rows={5}
                  className="w-full border border-slate-200 rounded-lg px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
                  placeholder="How can we help?"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-sky-500 text-white font-semibold py-3 rounded-lg hover:bg-sky-600 transition-colors"
              >
                Send Message
              </button>
            </form>
          </section>
        </AnimatedSection>
      </main>
    </>
  )
}
