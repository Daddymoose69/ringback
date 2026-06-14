'use client'

import { useState } from 'react'

interface WaitlistFormProps {
  buttonLabel: string
  darkMode?: boolean
}

const PHONE_RE = /^\+?[\d\s\-().]{7,15}$/

export default function WaitlistForm({ buttonLabel, darkMode = false }: WaitlistFormProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!PHONE_RE.test(phone)) {
      setStatus('error')
      setErrorMessage('Please enter a valid phone number')
      return
    }
    setStatus('loading')
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone }),
      })
      if (!res.ok) {
        const data = await res.json()
        setErrorMessage(data.error ?? 'Something went wrong — try again')
        setStatus('error')
        return
      }
      setStatus('success')
    } catch {
      setErrorMessage('Something went wrong — try again')
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <p className="text-sky-600 font-semibold text-center py-4">
        You&#39;re on the waitlist! We&#39;ll text you when we launch. 🎉
      </p>
    )
  }

  const inputBase =
    'rounded-lg border px-4 py-2.5 text-sm flex-1 min-w-0 focus:outline-none focus:ring-2 focus:ring-sky-400 disabled:opacity-50'
  const inputStyle = darkMode
    ? `${inputBase} bg-white/10 border-white/30 text-white placeholder-white/60`
    : `${inputBase} bg-white border-slate-200 text-slate-800 placeholder-slate-400`

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          required
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={status === 'loading'}
          className={inputStyle}
        />
        <input
          type="email"
          required
          placeholder="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={status === 'loading'}
          className={inputStyle}
        />
        <input
          type="tel"
          required
          placeholder="Phone number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          disabled={status === 'loading'}
          className={inputStyle}
        />
        <button
          type="submit"
          disabled={status === 'loading'}
          className="bg-sky-500 hover:bg-sky-600 text-white font-semibold text-sm px-6 py-2.5 rounded-lg whitespace-nowrap disabled:opacity-60 transition-colors"
        >
          {status === 'loading' ? '...' : buttonLabel}
        </button>
      </div>
      {status === 'error' && (
        <p className="text-red-400 text-xs mt-2">{errorMessage}</p>
      )}
    </form>
  )
}
