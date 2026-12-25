/** Session-scoped flag so a demo visit survives refreshes without leaking into a new tab. */
export const DEMO_SESSION_KEY = 'weavrcrm_demo_session'

export function readDemoSession(): boolean {
  try {
    return sessionStorage.getItem(DEMO_SESSION_KEY) === '1'
  } catch {
    return false
  }
}

export function writeDemoSession(active: boolean): void {
  try {
    if (active) sessionStorage.setItem(DEMO_SESSION_KEY, '1')
    else sessionStorage.removeItem(DEMO_SESSION_KEY)
  } catch { /* storage unavailable */ }
}
