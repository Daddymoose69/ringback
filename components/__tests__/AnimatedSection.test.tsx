import { render, screen } from '@testing-library/react'
import AnimatedSection from '../AnimatedSection'

jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: React.HTMLAttributes<HTMLDivElement> & { children?: React.ReactNode }) => (
      <div {...props}>{children}</div>
    ),
  },
  useInView: () => true,
  useReducedMotion: () => false,
}))

describe('AnimatedSection', () => {
  it('renders its children', () => {
    render(
      <AnimatedSection>
        <p>Hello world</p>
      </AnimatedSection>
    )
    expect(screen.getByText('Hello world')).toBeInTheDocument()
  })

  it('accepts an optional delay prop without errors', () => {
    const { container } = render(
      <AnimatedSection delay={0.3}>
        <span>Delayed content</span>
      </AnimatedSection>
    )
    expect(container.firstChild).not.toBeNull()
  })
})
