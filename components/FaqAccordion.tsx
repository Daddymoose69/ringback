'use client'
import { useState } from 'react'

interface FaqItem {
  question: string
  answer: string
}

interface FaqAccordionProps {
  items: FaqItem[]
}

export default function FaqAccordion({ items }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  function toggle(i: number) {
    setOpenIndex(openIndex === i ? null : i)
  }

  return (
    <div className="divide-y divide-slate-100">
      {items.map((item, i) => (
        <div key={i} className="py-4">
          <button
            onClick={() => toggle(i)}
            className="w-full text-left flex justify-between items-center gap-4 text-slate-800 font-medium"
          >
            <span>{item.question}</span>
            <span className="text-slate-400 text-lg shrink-0">
              {openIndex === i ? '−' : '+'}
            </span>
          </button>
          {openIndex === i && (
            <p className="mt-3 text-slate-500 text-sm leading-relaxed">{item.answer}</p>
          )}
        </div>
      ))}
    </div>
  )
}
