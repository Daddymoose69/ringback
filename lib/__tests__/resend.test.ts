import { sendWaitlistConfirmation } from '../resend'
import { Resend } from 'resend'

jest.mock('resend', () => ({
  Resend: jest.fn(),
}))

const mockSend = jest.fn()

beforeEach(() => {
  jest.resetAllMocks()
  ;(Resend as jest.Mock).mockImplementation(() => ({
    emails: { send: mockSend },
  }))
})

describe('sendWaitlistConfirmation', () => {
  it('sends email when RESEND_API_KEY is set', async () => {
    process.env.RESEND_API_KEY = 'test-key'
    process.env.FROM_EMAIL = 'hello@ringback.io'
    mockSend.mockResolvedValue({ id: 'email-123' })

    await sendWaitlistConfirmation('Alice', 'alice@example.com', '555-1234')

    expect(Resend).toHaveBeenCalledWith('test-key')
    expect(mockSend).toHaveBeenCalledWith(
      expect.objectContaining({
        from: 'hello@ringback.io',
        to: 'alice@example.com',
        subject: expect.stringContaining('waitlist'),
      })
    )
    delete process.env.RESEND_API_KEY
    delete process.env.FROM_EMAIL
  })

  it('skips sending when RESEND_API_KEY is not set', async () => {
    delete process.env.RESEND_API_KEY

    await sendWaitlistConfirmation('Bob', 'bob@example.com', '555-5678')

    expect(Resend).not.toHaveBeenCalled()
    expect(mockSend).not.toHaveBeenCalled()
  })

  it('falls back to onboarding@resend.dev when FROM_EMAIL is not set', async () => {
    process.env.RESEND_API_KEY = 'test-key'
    delete process.env.FROM_EMAIL
    mockSend.mockResolvedValue({ id: 'email-456' })

    await sendWaitlistConfirmation('Carol', 'carol@example.com', '555-9999')

    expect(mockSend).toHaveBeenCalledWith(
      expect.objectContaining({ from: 'onboarding@resend.dev' })
    )
    delete process.env.RESEND_API_KEY
  })

  it('catches and logs send errors without throwing', async () => {
    process.env.RESEND_API_KEY = 'test-key'
    mockSend.mockRejectedValue(new Error('Network failure'))
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {})

    await expect(
      sendWaitlistConfirmation('Dave', 'dave@example.com', '555-0000')
    ).resolves.toBeUndefined()

    expect(consoleSpy).toHaveBeenCalled()
    consoleSpy.mockRestore()
    delete process.env.RESEND_API_KEY
  })

  it('includes the recipient name and phone in the email HTML', async () => {
    process.env.RESEND_API_KEY = 'test-key'
    mockSend.mockResolvedValue({ id: 'email-789' })

    await sendWaitlistConfirmation('Eve', 'eve@example.com', '555-1111')

    const call = mockSend.mock.calls[0][0]
    expect(call.html).toContain('Eve')
    expect(call.html).toContain('555-1111')
    delete process.env.RESEND_API_KEY
  })
})
