import type { VercelRequest, VercelResponse } from '@vercel/node'
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || ''
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { email, code } = (req.body ?? {}) as { email?: string; code?: string }
  if (!email || !code) return res.status(400).json({ error: 'Email and code are required' })
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    return res.status(500).json({ error: 'Supabase service role is not configured' })
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)
  const { data, error } = await supabase
    .from('email_verifications')
    .select('code, expires_at, verified')
    .eq('email', email)
    .maybeSingle()

  if (error || !data) return res.status(400).json({ error: 'No verification code found for this email' })
  if (data.verified) return res.status(200).json({ ok: true, alreadyVerified: true })
  if (data.code !== code.trim()) return res.status(400).json({ error: 'Incorrect verification code' })
  if (new Date(data.expires_at).getTime() < Date.now()) {
    return res.status(400).json({ error: 'Verification code has expired' })
  }

  const { error: updateError } = await supabase
    .from('email_verifications')
    .update({ verified: true })
    .eq('email', email)
  if (updateError) return res.status(500).json({ error: 'Could not verify code' })

  return res.status(200).json({ ok: true })
}
