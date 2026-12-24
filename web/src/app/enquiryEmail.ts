export type EnquiryMail = {name: string; email: string; phone: string; serviceType: string; serviceOption: string | null; message: string | null}

/** Emails a booking enquiry to Doug through Resend. Replying to it answers the visitor. Off until RESEND_API_KEY is set. */
export async function sendEnquiryEmail(e: EnquiryMail): Promise<boolean> {
  const key = process.env.RESEND_API_KEY
  if (!key) {
    console.warn('Enquiry saved but not emailed: RESEND_API_KEY is not set')
    return false
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {Authorization: `Bearer ${key}`, 'Content-Type': 'application/json'},
      body: JSON.stringify({
        from: process.env.ENQUIRY_EMAIL_FROM || 'DougSilton.com <bookings@dougsilton.com>',
        to: [process.env.ENQUIRY_EMAIL_TO || 'dougsilton@gmail.com'],
        reply_to: e.email,
        subject: `Booking enquiry: ${e.serviceType} - ${e.name}`.replace(/\s+/g, ' ').slice(0, 200),
        text: [
          `Name: ${e.name}`,
          `Email: ${e.email}`,
          `Phone: ${e.phone}`,
          `Service: ${e.serviceType}${e.serviceOption ? ` - ${e.serviceOption}` : ''}`,
          '',
          'Message:',
          e.message || '(none)',
        ].join('\n'),
      }),
      signal: AbortSignal.timeout(10_000),
    })
    if (!res.ok) console.error(`Enquiry email failed: Resend answered ${res.status}`)
    return res.ok
  } catch (err) {
    console.error('Enquiry email failed:', err instanceof Error ? err.name : 'unknown error')
    return false
  }
}
