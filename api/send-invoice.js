// Vercel serverless function: emails the branded invoice through Resend (phase 2).
// Env: RESEND_API_KEY, MAIL_FROM (e.g. "Zaba Fashions <orders@zabafashions.com>"), PUBLIC_LOGO_URL
import { invoiceEmail } from '../src/lib/emails.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()
  const order = req.body?.order
  if (!order?.id || !order?.customer?.email) return res.status(400).json({ error: 'Missing order' })
  const mail = invoiceEmail(order, process.env.PUBLIC_LOGO_URL)
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: process.env.MAIL_FROM, to: [mail.to], subject: mail.subject, html: mail.html }),
  })
  res.status(r.ok ? 200 : 502).json(await r.json())
}
