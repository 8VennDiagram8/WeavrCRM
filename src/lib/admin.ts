import { useAuth } from '../auth/AuthContext'

/**
 * Workspace administrator accounts.
 *
 * The signed-in email is the authoritative source of admin privileges — the
 * `workspace_members.role` field is only a display label and can be edited from
 * the All Users page, so it must not grant access on its own.
 *
 * Override the default with a comma-separated VITE_ADMIN_EMAIL list. The email
 * is not a secret; it is exposed to the browser on purpose.
 */
const DEFAULT_ADMIN_EMAILS = ['venjrd@gmail.com']

const configured = (import.meta.env.VITE_ADMIN_EMAIL ?? '')
  .split(',')
  .map(email => email.trim().toLowerCase())
  .filter(Boolean)

export const ADMIN_EMAILS: readonly string[] = configured.length ? configured : DEFAULT_ADMIN_EMAILS

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false
  return ADMIN_EMAILS.includes(email.trim().toLowerCase())
}

/** True when the current signed-in user has full workspace admin access. */
export function useIsAdmin(): boolean {
  const { email, mode, isDemo } = useAuth()
  // Demo visitors must never reach Admin Control (which lists real workspace records).
  if (isDemo) return false
  // Local mode is a single-user workspace, so it always has full access.
  if (mode === 'local') return true
  return isAdminEmail(email)
}
