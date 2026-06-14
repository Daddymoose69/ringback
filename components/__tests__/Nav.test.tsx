import { render, screen, fireEvent } from '@testing-library/react'
import Nav from '../Nav'

// Mock next/link to render as plain <a>
jest.mock('next/link', () => {
  const Link = ({ href, children, ...props }: { href: string; children: React.ReactNode; [key: string]: unknown }) => (
    <a href={href} {...props}>{children}</a>
  )
  Link.displayName = 'Link'
  return Link
})

describe('Nav', () => {
  it('renders the Ringback logo', () => {
    render(<Nav />)
    expect(screen.getByText('Ringback')).toBeInTheDocument()
  })

  it('renders Pricing, About, and Contact links on desktop', () => {
    render(<Nav />)
    expect(screen.getByRole('link', { name: /pricing/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /about/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /contact/i })).toBeInTheDocument()
  })

  it('shows Features dropdown trigger', () => {
    render(<Nav />)
    expect(screen.getByRole('button', { name: /features/i })).toBeInTheDocument()
  })

  it('reveals How It Works and FAQ links when Features is clicked', () => {
    render(<Nav />)
    fireEvent.click(screen.getByRole('button', { name: /features/i }))
    expect(screen.getByRole('link', { name: /how it works/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /faq/i })).toBeInTheDocument()
  })

  it('renders a hamburger button for mobile', () => {
    render(<Nav />)
    // The hamburger button should be present (it may be hidden visually via CSS but still in the DOM)
    expect(screen.getByRole('button', { name: /menu/i })).toBeInTheDocument()
  })

  it('opens mobile menu when hamburger is clicked', () => {
    render(<Nav />)
    fireEvent.click(screen.getByRole('button', { name: /menu/i }))
    // After clicking hamburger, the mobile overlay / close button should appear
    expect(screen.getByRole('button', { name: /close/i })).toBeInTheDocument()
  })
})
