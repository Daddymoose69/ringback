import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import WaitlistForm from '../WaitlistForm'

const mockFetch = jest.fn()
global.fetch = mockFetch

describe('WaitlistForm', () => {
  beforeEach(() => {
    mockFetch.mockClear()
  })

  it('renders email input, phone input, and submit button', () => {
    render(<WaitlistForm buttonLabel="Get Early Access" />)
    expect(screen.getByPlaceholderText('Email address')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Phone number')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Get Early Access' })).toBeInTheDocument()
  })

  it('disables inputs and button while submitting', async () => {
    let resolve: (v: unknown) => void
    mockFetch.mockImplementationOnce(() => new Promise((r) => { resolve = r }))

    render(<WaitlistForm buttonLabel="Get Early Access" />)
    fireEvent.change(screen.getByPlaceholderText('Email address'), {
      target: { value: 'test@example.com' },
    })
    fireEvent.change(screen.getByPlaceholderText('Phone number'), {
      target: { value: '+15551234567' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Get Early Access' }))

    expect(screen.getByPlaceholderText('Email address')).toBeDisabled()
    expect(screen.getByPlaceholderText('Phone number')).toBeDisabled()
    expect(screen.getByRole('button')).toBeDisabled()

    resolve!({ ok: true, json: async () => ({ success: true }) })
  })

  it('replaces form with success message after successful submit', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true }),
    })
    render(<WaitlistForm buttonLabel="Get Early Access" />)
    fireEvent.change(screen.getByPlaceholderText('Email address'), {
      target: { value: 'test@example.com' },
    })
    fireEvent.change(screen.getByPlaceholderText('Phone number'), {
      target: { value: '+15551234567' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Get Early Access' }))

    await waitFor(() =>
      expect(screen.getByText(/you're on the list/i)).toBeInTheDocument()
    )
    expect(screen.queryByPlaceholderText('Email address')).not.toBeInTheDocument()
  })

  it('shows error message when API returns non-ok response', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: 'Server error' }),
    })
    render(<WaitlistForm buttonLabel="Get Early Access" />)
    fireEvent.change(screen.getByPlaceholderText('Email address'), {
      target: { value: 'test@example.com' },
    })
    fireEvent.change(screen.getByPlaceholderText('Phone number'), {
      target: { value: '+15551234567' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Get Early Access' }))

    await waitFor(() =>
      expect(screen.getByText(/something went wrong/i)).toBeInTheDocument()
    )
  })

  it('shows error message when fetch throws', async () => {
    mockFetch.mockRejectedValueOnce(new Error('Network failure'))
    render(<WaitlistForm buttonLabel="Get Early Access" />)
    fireEvent.change(screen.getByPlaceholderText('Email address'), {
      target: { value: 'test@example.com' },
    })
    fireEvent.change(screen.getByPlaceholderText('Phone number'), {
      target: { value: '+15551234567' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Get Early Access' }))

    await waitFor(() =>
      expect(screen.getByText(/something went wrong/i)).toBeInTheDocument()
    )
  })
})
