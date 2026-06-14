export default function Nav() {
  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-slate-100">
      <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
        <span className="text-sky-500 font-extrabold text-xl tracking-tight">Ringback</span>
        <a
          href="#cta"
          className="bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold px-5 py-2 rounded-lg transition-colors"
        >
          Join Waitlist
        </a>
      </div>
    </nav>
  )
}
