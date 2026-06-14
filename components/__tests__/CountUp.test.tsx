import { render, screen } from '@testing-library/react'
import CountUp from '../CountUp'

jest.mock('framer-motion', () => ({
  useInView: () => true,
  useMotionValue: (initial: number) => ({ get: () => initial, set: jest.fn() }),
  animate: jest.fn((_from: unknown, to: number, opts: { onUpdate?: (v: number) => void; duration?: number }) => {
    opts?.onUpdate?.(to)
    return { stop: jest.fn() }
  }),
}))

describe('CountUp', () => {
  it('displays the target number when in view', () => {
    render(<CountUp to={62} />)
    expect(screen.getByText('62')).toBeInTheDocument()
  })

  it('displays the number with suffix', () => {
    render(<CountUp to={800} suffix="+" />)
    expect(screen.getByText('800+')).toBeInTheDocument()
  })

  it('renders without suffix by default', () => {
    render(<CountUp to={5} />)
    expect(screen.getByText('5')).toBeInTheDocument()
  })
})
