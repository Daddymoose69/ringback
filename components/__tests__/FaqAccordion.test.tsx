import { render, screen, fireEvent } from '@testing-library/react'
import FaqAccordion from '../FaqAccordion'

const items = [
  { question: 'Is this free?', answer: 'Yes, beta is free.' },
  { question: 'How does it work?', answer: 'Magic and robots.' },
  { question: 'Can I cancel?', answer: 'Anytime you want.' },
]

describe('FaqAccordion', () => {
  it('renders all questions', () => {
    render(<FaqAccordion items={items} />)
    expect(screen.getByText('Is this free?')).toBeInTheDocument()
    expect(screen.getByText('How does it work?')).toBeInTheDocument()
    expect(screen.getByText('Can I cancel?')).toBeInTheDocument()
  })

  it('answers are not visible before clicking', () => {
    render(<FaqAccordion items={items} />)
    expect(screen.queryByText('Yes, beta is free.')).not.toBeInTheDocument()
  })

  it('shows answer when question is clicked', () => {
    render(<FaqAccordion items={items} />)
    fireEvent.click(screen.getByText('Is this free?'))
    expect(screen.getByText('Yes, beta is free.')).toBeInTheDocument()
  })

  it('closes open answer when clicked again', () => {
    render(<FaqAccordion items={items} />)
    fireEvent.click(screen.getByText('Is this free?'))
    expect(screen.getByText('Yes, beta is free.')).toBeInTheDocument()
    fireEvent.click(screen.getByText('Is this free?'))
    expect(screen.queryByText('Yes, beta is free.')).not.toBeInTheDocument()
  })

  it('closes previously open answer when another question is clicked (single-open)', () => {
    render(<FaqAccordion items={items} />)
    fireEvent.click(screen.getByText('Is this free?'))
    expect(screen.getByText('Yes, beta is free.')).toBeInTheDocument()
    fireEvent.click(screen.getByText('How does it work?'))
    expect(screen.queryByText('Yes, beta is free.')).not.toBeInTheDocument()
    expect(screen.getByText('Magic and robots.')).toBeInTheDocument()
  })
})
