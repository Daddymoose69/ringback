import { Resend } from 'resend'

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

function buildEmailHtml(name: string, phone: string): string {
  const safeName = escapeHtml(name)
  const safePhone = escapeHtml(phone)
  return `
    <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:32px;">
      <h1 style="color:#0c4a6e;font-size:24px;margin-bottom:8px;">Hey ${safeName}, you're in.</h1>
      <p style="color:#475569;margin-bottom:24px;">
        You're on the Ringback waitlist. We'll text you at <strong>${safePhone}</strong> when beta opens.
      </p>
      <ul style="color:#475569;padding-left:20px;margin-bottom:24px;">
        <li>Your $79/mo price is locked in forever</li>
        <li>No credit card needed until you're ready</li>
        <li>We'll reach out personally before launch</li>
      </ul>
      <p style="color:#475569;margin-bottom:24px;">
        Know another contractor who loses jobs to missed calls?
        Send them to <a href="https://ringback.vercel.app" style="color:#0ea5e9;">ringback.vercel.app</a>
      </p>
      <p style="color:#94a3b8;font-size:12px;">
        To unsubscribe, reply to this email with "unsubscribe".
      </p>
    </div>
  `
}

export async function sendWaitlistConfirmation(
  name: string,
  email: string,
  phone: string
): Promise<void> {
  if (!process.env.RESEND_API_KEY) return
  const resend = new Resend(process.env.RESEND_API_KEY)
  try {
    await resend.emails.send({
      from: process.env.FROM_EMAIL ?? 'onboarding@resend.dev',
      to: email,
      subject: "You're on the Ringback waitlist 🎉",
      html: buildEmailHtml(name, phone),
    })
  } catch (err) {
    console.error('[resend] failed to send confirmation email:', err)
  }
}
