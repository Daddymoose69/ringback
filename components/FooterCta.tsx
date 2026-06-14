import WaitlistForm from './WaitlistForm'

export default function FooterCta() {
  return (
    <section id="cta" className="bg-[#0c4a6e] py-20 px-6">
      <div className="max-w-2xl mx-auto text-center">
        <h2 className="text-3xl font-bold text-white mb-3">
          Start recovering missed calls today.
        </h2>
        <p className="text-sky-300 mb-8">Join the waitlist. Free during beta.</p>
        <div className="max-w-xl mx-auto mb-6">
          <WaitlistForm buttonLabel="Join Waitlist" darkMode />
        </div>
        <p className="text-sky-400/60 text-sm">© 2026 Ringback · No spam, ever.</p>
      </div>
    </section>
  )
}
