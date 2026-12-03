import type { VercelRequest, VercelResponse } from '@vercel/node'
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || ''
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || ''
const ADMIN_EMAILS = (process.env.ADMIN_EMAIL || process.env.VITE_ADMIN_EMAIL || 'venjrd@gmail.com')
  .split(',')
  .map(email => email.trim().toLowerCase())
  .filter(Boolean)

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { email, password, code } = (req.body ?? {}) as { email?: string; password?: string; code?: string }
  if (!email || !password || !code) return res.status(400).json({ error: 'Email, password and code are required' })
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' })
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
    return res.status(500).json({ error: 'Supabase service role is not configured' })
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY)

  // Verify the Brevo code first.
  const { data: verification, error: fetchError } = await supabase
    .from('email_verifications')
    .select('code, expires_at, verified')
    .eq('email', email)
    .maybeSingle()

  if (fetchError || !verification) return res.status(400).json({ error: 'No verification code found for this email' })
  if (verification.code !== code.trim()) return res.status(400).json({ error: 'Incorrect verification code' })
  if (new Date(verification.expires_at).getTime() < Date.now()) {
    return res.status(400).json({ error: 'Verification code has expired' })
  }

  // Create the account with email already confirmed — no Supabase confirmation email.
  const { error: createError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  })

  if (createError) {
    const message = createError.message || 'Could not create account'
    if (/already.*registered|already exists|duplicate/i.test(message)) {
      return res.status(409).json({ error: 'An account with this email already exists' })
    }
    return res.status(400).json({ error: message })
  }

  await supabase.from('email_verifications').update({ verified: true }).eq('email', email)

  // Register the new user as a workspace member so they appear in team chat.
  await supabase.from('workspace_members').upsert({
    id: `member-${email}`,
    name: email.split('@')[0],
    email,
    role: ADMIN_EMAILS.includes(email.trim().toLowerCase()) ? 'Admin' : 'Member',
    active: true,
  }, { onConflict: 'id' })

  return res.status(200).json({ ok: true })
}
