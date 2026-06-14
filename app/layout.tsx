import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Ringback — Miss the call. Book the job anyway.',
  description:
    'Ringback automatically texts back every missed call within seconds, then uses AI to book the appointment. Built for plumbers, HVAC, electricians, and contractors.',
  openGraph: {
    title: 'Ringback — Miss the call. Book the job anyway.',
    description:
      'AI-powered missed call recovery and appointment booking for local service businesses.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
