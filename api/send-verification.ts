import type { VercelRequest, VercelResponse } from '@vercel/node'
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || ''
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || ''
const BREVO_API_KEY = process.env.BREVO_API_KEY || ''
const BREVO_SENDER_EMAIL = process.env.BREVO_SENDER_EMAIL || ''
const BREVO_SENDER_NAME = process.env.BREVO_SENDER_NAME || 'WeavrCRM'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { email } = (req.body ?? {}) as { email?: string }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'A valid email address is required' })
  }
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    return res.status(500).json({ error: 'Supabase service role is not configured' })
  }
  if (!BREVO_API_KEY || !BREVO_SENDER_EMAIL) {
    return res.status(500).json({ error: 'Brevo is not configured' })
  }

  const code = String(Math.floor(100000 + Math.random() * 900000))
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString()

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)
  const { error: dbError } = await supabase
    .from('email_verifications')
    .upsert({ email, code, expires_at: expiresAt, verified: false }, { onConflict: 'email' })
  if (dbError) return res.status(500).json({ error: 'Could not store verification code' })

  const brevoResponse = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': BREVO_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sender: { name: BREVO_SENDER_NAME, email: BREVO_SENDER_EMAIL },
      to: [{ email }],
      subject: 'Verify your WeavrCRM account',
      htmlContent: `
        <div style="font-family:Inter,Arial,sans-serif;max-width:480px;margin:0 auto;padding:32px;color:#111">
          <h2 style="margin:0 0 12px">Verify your email</h2>
          <p style="margin:0 0 20px;color:#555">Use the code below to finish creating your WeavrCRM account. It expires in 10 minutes.</p>
          <div style="font-size:32px;font-weight:800;letter-spacing:6px;padding:16px 20px;background:#f4f6ef;border-radius:12px;text-align:center;color:#7aa900">${code}</div>
          <p style="margin:20px 0 0;font-size:12px;color:#888">If you didn't request this, you can ignore this email.</p>
        </div>
      `,
    }),
  })

  if (!brevoResponse.ok) {
    const detail = await brevoResponse.text()
    return res.status(502).json({ error: 'Could not send verification email', detail })
  }

  return res.status(200).json({ ok: true })
}
