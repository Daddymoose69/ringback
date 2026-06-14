import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import WaitlistForm from '../WaitlistForm'

global.fetch = jest.fn()

beforeEach(() => {
  jest.resetAllMocks()
})

describe('WaitlistForm', () => {
  it('renders name, email, and phone fields', () => {
    render(<WaitlistForm buttonLabel="Join" />)
    expect(screen.getByPlaceholderText(/name/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/email/i)).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/phone/i)).toBeInTheDocument()
  })

  it('submits name, email, and phone to /api/waitlist', async () => {
    ;(fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    })
    render(<WaitlistForm buttonLabel="Join" />)

    fireEvent.change(screen.getByPlaceholderText(/name/i), {
      target: { value: 'Alice Smith' },
    })
    fireEvent.change(screen.getByPlaceholderText(/email/i), {
      target: { value: 'alice@example.com' },
    })
    fireEvent.change(screen.getByPlaceholderText(/phone/i), {
      target: { value: '555-1234' },
    })
    fireEvent.click(screen.getByRole('button', { name: /join/i }))

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        '/api/waitlist',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ name: 'Alice Smith', email: 'alice@example.com', phone: '555-1234' }),
        })
      )
    })
  })

  it('shows loading state while submitting', async () => {
    ;(fetch as jest.Mock).mockImplementation(
      () => new Promise((resolve) => setTimeout(() => resolve({ ok: true, json: async () => ({}) }), 100))
    )
    render(<WaitlistForm buttonLabel="Join" />)
    fireEvent.change(screen.getByPlaceholderText(/name/i), { target: { value: 'Bob' } })
    fireEvent.change(screen.getByPlaceholderText(/email/i), { target: { value: 'bob@x.com' } })
    fireEvent.change(screen.getByPlaceholderText(/phone/i), { target: { value: '555-0000' } })
    fireEvent.click(screen.getByRole('button', { name: /join/i }))
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('shows success state after successful submit', async () => {
    ;(fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    })
    render(<WaitlistForm buttonLabel="Join" />)
    fireEvent.change(screen.getByPlaceholderText(/name/i), { target: { value: 'Carol' } })
    fireEvent.change(screen.getByPlaceholderText(/email/i), { target: { value: 'carol@x.com' } })
    fireEvent.change(screen.getByPlaceholderText(/phone/i), { target: { value: '555-9999' } })
    fireEvent.click(screen.getByRole('button', { name: /join/i }))
    await waitFor(() => {
      expect(screen.getByText(/you're on the waitlist/i)).toBeInTheDocument()
    })
  })

  it('shows error state when fetch fails', async () => {
    ;(fetch as jest.Mock).mockResolvedValue({
      ok: false,
      json: async () => ({ error: 'Already on waitlist' }),
    })
    render(<WaitlistForm buttonLabel="Join" />)
    fireEvent.change(screen.getByPlaceholderText(/name/i), { target: { value: 'Dave' } })
    fireEvent.change(screen.getByPlaceholderText(/email/i), { target: { value: 'dave@x.com' } })
    fireEvent.change(screen.getByPlaceholderText(/phone/i), { target: { value: '555-1111' } })
    fireEvent.click(screen.getByRole('button', { name: /join/i }))
    await waitFor(() => {
      expect(screen.getByText(/already on waitlist/i)).toBeInTheDocument()
    })
  })

  it('does not submit when name is empty', async () => {
    render(<WaitlistForm buttonLabel="Join" />)
    fireEvent.change(screen.getByPlaceholderText(/email/i), { target: { value: 'e@x.com' } })
    fireEvent.change(screen.getByPlaceholderText(/phone/i), { target: { value: '555-0001' } })
    fireEvent.click(screen.getByRole('button', { name: /join/i }))
    // HTML5 required attribute should prevent form submission
    expect(fetch).not.toHaveBeenCalled()
  })
})
