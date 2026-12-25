import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { readDemoSession, writeDemoSession } from './demo'

export type AuthMode = 'supabase' | 'local'

interface AuthValue {
  mode: AuthMode
  session: Session | null
  email: string | null
  loading: boolean
  isDemo: boolean
  enterDemo: () => void
  exitDemo: () => void
  justSignedIn: boolean
  dismissWelcome: () => void
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string) => Promise<{ needsConfirmation: boolean }>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const mode: AuthMode = supabase ? 'supabase' : 'local'
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [isDemo, setIsDemo] = useState(readDemoSession)
  const [justSignedIn, setJustSignedIn] = useState(false)

  const dismissWelcome = useCallback(() => setJustSignedIn(false), [])

  const enterDemo = useCallback(() => {
    writeDemoSession(true)
    setIsDemo(true)
    setJustSignedIn(false)
  }, [])

  const exitDemo = useCallback(() => {
    writeDemoSession(false)
    setIsDemo(false)
    setJustSignedIn(false)
  }, [])

  useEffect(() => {
    // Demo mode never needs a Supabase session; re-subscribe when leaving demo.
    if (isDemo || !supabase) { setLoading(false); return }
    let active = true
    void supabase.auth.getSession().then(({ data }) => {
      if (active) { setSession(data.session); setLoading(false) }
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => {
      if (active) {
        setSession(next)
        setLoading(false)
        if (_event === 'SIGNED_OUT') setJustSignedIn(false)
      }
    })
    return () => { active = false; subscription.unsubscribe() }
  }, [isDemo])

  const signIn = async (email: string, password: string) => {
    if (!supabase) throw new Error('Authentication requires Supabase configuration.')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw new Error(error.message)
    setJustSignedIn(true)
  }

  const signUp = async (email: string, password: string) => {
    if (!supabase) throw new Error('Authentication requires Supabase configuration.')
    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) throw new Error(error.message)
    return { needsConfirmation: !data.session }
  }

  const signOut = async () => {
    if (!supabase) return
    const { error } = await supabase.auth.signOut()
    if (error) throw new Error(error.message)
    setJustSignedIn(false)
  }

  const value: AuthValue = {
    mode, session, email: session?.user?.email ?? null, loading,
    isDemo, enterDemo, exitDemo,
    justSignedIn, dismissWelcome,
    signIn, signUp, signOut,
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
