'use client'
import Link from 'next/link'
import { useState, useEffect, useRef } from 'react'

export default function Nav() {
  const [featuresOpen, setFeaturesOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const featuresRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (featuresRef.current && !featuresRef.current.contains(e.target as Node)) {
        setFeaturesOpen(false)
      }
    }
    if (featuresOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [featuresOpen])

  return (
    <nav className="bg-white border-b border-slate-100 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="font-extrabold text-sky-500 text-xl">
          Ringback
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-6 text-sm text-slate-600">
          {/* Features dropdown */}
          <div className="relative" ref={featuresRef}>
            <button
              aria-label="Features"
              onClick={() => setFeaturesOpen((o) => !o)}
              className="flex items-center gap-1 hover:text-sky-500 transition-colors"
            >
              Features <span aria-hidden>▾</span>
            </button>
            {featuresOpen && (
              <div className="absolute top-full left-0 mt-2 bg-white border border-slate-100 rounded-lg shadow-lg py-2 min-w-[160px] z-10">
                <Link
                  href="/how-it-works"
                  className="block px-4 py-2 hover:bg-slate-50 text-slate-700"
                  onClick={() => setFeaturesOpen(false)}
                >
                  How It Works
                </Link>
                <Link
                  href="/faq"
                  className="block px-4 py-2 hover:bg-slate-50 text-slate-700"
                  onClick={() => setFeaturesOpen(false)}
                >
                  FAQ
                </Link>
              </div>
            )}
          </div>

          <Link href="/pricing" className="hover:text-sky-500 transition-colors">Pricing</Link>
          <Link href="/about" className="hover:text-sky-500 transition-colors">About</Link>
          <Link href="/contact" className="hover:text-sky-500 transition-colors">Contact</Link>
        </div>

        {/* CTA + hamburger */}
        <div className="flex items-center gap-3">
          <Link
            href="/pricing#waitlist"
            className="hidden md:block bg-sky-500 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-sky-600 transition-colors"
          >
            Start Free Trial
          </Link>
          <button
            aria-label="Menu"
            onClick={() => setMobileOpen(true)}
            className="md:hidden text-slate-600 text-2xl leading-none"
          >
            ☰
          </button>
        </div>
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-white z-50 flex flex-col p-6">
          <div className="flex justify-between items-center mb-8">
            <span className="font-extrabold text-sky-500 text-xl">Ringback</span>
            <button
              aria-label="Close"
              onClick={() => setMobileOpen(false)}
              className="text-slate-400 text-2xl leading-none"
            >
              ✕
            </button>
          </div>
          <div className="flex flex-col gap-4 text-slate-700 text-lg">
            <span className="font-semibold text-sm text-slate-400 uppercase tracking-wide">Features</span>
            <Link href="/how-it-works" className="pl-3" onClick={() => setMobileOpen(false)}>How It Works</Link>
            <Link href="/faq" className="pl-3" onClick={() => setMobileOpen(false)}>FAQ</Link>
            <Link href="/pricing" onClick={() => setMobileOpen(false)}>Pricing</Link>
            <Link href="/about" onClick={() => setMobileOpen(false)}>About</Link>
            <Link href="/contact" onClick={() => setMobileOpen(false)}>Contact</Link>
            <Link
              href="/pricing#waitlist"
              className="mt-4 bg-sky-500 text-white text-center font-semibold py-3 rounded-lg"
              onClick={() => setMobileOpen(false)}
            >
              Start Free Trial
            </Link>
          </div>
        </div>
      )}
    </nav>
  )
}
