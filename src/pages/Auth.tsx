import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Check, Eye, EyeOff, LockKeyhole, Mail, Play, ShieldCheck, Users } from 'lucide-react'
import { BrandMark } from '../components/Sidebar'
import { useAuth } from '../auth/AuthContext'
import { useToast } from '../components/Toast'
import { Button } from '../components/ui'
import { createAccount, sendVerificationCode } from '../lib/verification'

function AuthShell({ children, heading, subtitle }: { children: ReactNode; heading: string; subtitle: string }) {
  const { enterDemo } = useAuth()
  const navigate = useNavigate()

  const openDemo = () => {
    enterDemo()
    navigate('/', { replace: true })
  }

  return (
    <div className="relative z-[1] flex min-h-screen">
      <aside className="relative hidden flex-1 flex-col justify-between overflow-hidden border-r border-line bg-gradient-to-br from-[#0c0f0a] to-bg p-10 lg:flex">
        <div className="grid-fade pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full opacity-70" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-volt/[0.06] blur-3xl" />
        <div className="relative flex items-center gap-3">
          <BrandMark />
          <div className="leading-tight">
            <div className="text-[17px] font-extrabold tracking-tight">Weavr<span className="metallic-text">CRM</span></div>
            <div className="text-[10px] tracking-wide text-muted">Work beautifully.</div>
          </div>
        </div>

        <div className="relative max-w-md">
          <h2 className="text-[40px] font-extrabold leading-[1.1] tracking-tight">
            Your workspace, <span className="metallic-text">beautifully organized.</span>
          </h2>
          <p className="mt-5 text-sm leading-relaxed text-muted">
            Contacts, deals, tasks and conversations — one polished place to keep your team moving forward.
          </p>
          <div className="mt-8 flex flex-col gap-3">
            {[
              { icon: Users, text: 'Keep every relationship in one view' },
              { icon: ShieldCheck, text: 'Your data stays private and secure' },
              { icon: Check, text: 'Ready for your team, on any device' },
            ].map(item => (
              <div key={item.text} className="flex items-center gap-3 text-[12.5px] text-ink2">
                <span className="grid h-8 w-8 place-items-center rounded-[9px] border border-line bg-volt/10 text-volt"><item.icon size={15} /></span>
                {item.text}
              </div>
            ))}
          </div>
        </div>

        <div className="relative text-[11px] text-muted2">© {new Date().getFullYear()} WeavrCRM</div>
      </aside>

      <main className="flex flex-1 items-center justify-center p-5 sm:p-8">
        <div className="w-full max-w-[400px]">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <BrandMark />
            <div className="text-[17px] font-extrabold tracking-tight">Weavr<span className="metallic-text">CRM</span></div>
          </div>
          <h1 className="text-[26px] font-extrabold tracking-tight">{heading}</h1>
          <p className="mt-2 text-[13px] text-muted">{subtitle}</p>
          {children}

          <div className="mt-6">
            <div className="mb-5 flex items-center gap-3 text-[10.5px] font-semibold uppercase tracking-[1.2px] text-muted2">
              <span className="h-px flex-1 bg-line" />
              or explore first
              <span className="h-px flex-1 bg-line" />
            </div>
            <button
              type="button"
              onClick={openDemo}
              className="group flex w-full items-center gap-3 rounded-[11px] border border-line-strong bg-gradient-to-r from-volt/[0.12] to-volt/[0.03] p-3 text-left transition-all hover:border-volt hover:from-volt/[0.18] hover:to-volt/[0.06]"
            >
              <span className="grid h-9 w-9 flex-none place-items-center rounded-[9px] border border-volt/30 bg-volt/15 text-volt">
                <Play size={15} fill="currentColor" />
              </span>
              <span className="min-w-0">
                <span className="block text-[13px] font-bold tracking-tight">Use Demo Workspace</span>
                <span className="block text-[11px] text-muted">Explore the dashboard with sample data — no sign-in needed</span>
              </span>
              <ArrowRight size={16} className="ml-auto flex-none text-volt transition-transform group-hover:translate-x-0.5" />
            </button>
            <p className="mt-2.5 text-center text-[10.5px] text-muted2">
              Demo changes stay in this browser and never sync to your account.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}

function PasswordField({ value, onChange, disabled = false }: { value: string; onChange: (v: string) => void; disabled?: boolean }) {
  const [visible, setVisible] = useState(false)
  return (
    <label className="mb-4 block">
      <span className="mb-1.5 block text-[11.5px] font-semibold text-ink2">Password</span>
      <span className="relative block">
        <input
          className="input pr-11"
          type={visible ? 'text' : 'password'}
          required
          minLength={6}
          autoComplete="current-password"
          disabled={disabled}
          value={value}
          onChange={e => onChange(e.target.value)}
        />
        <button
          type="button"
          disabled={disabled}
          onClick={() => setVisible(v => !v)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-volt"
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </span>
    </label>
  )
}

export function SignInPage() {
  const { mode, signIn } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(''); setBusy(true)
    try { await signIn(email, password); navigate('/') }
    catch (err) { setError(err instanceof Error ? err.message : 'Unable to sign in') }
    finally { setBusy(false) }
  }

  return (
    <AuthShell heading="Welcome back" subtitle="Sign in to continue to your workspace.">
      <form onSubmit={submit} className="mt-7">
        <label className="mb-4 block">
          <span className="mb-1.5 block text-[11.5px] font-semibold text-ink2">Email address</span>
          <span className="relative block">
            <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input className="input pl-10" type="email" required autoComplete="email" disabled={mode === 'local'} value={email} onChange={e => setEmail(e.target.value)} />
          </span>
        </label>
        <PasswordField value={password} onChange={setPassword} disabled={mode === 'local'} />
        {mode !== 'local' && (
          <>
            {error && <div className="mb-4 rounded-[9px] border border-bad/30 bg-bad/10 px-3 py-2.5 text-[12px] text-bad">{error}</div>}
            <Button variant="accent" type="submit" className="w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Button>
          </>
        )}
      </form>
      <p className="mt-6 text-center text-[12px] text-muted">
        New to WeavrCRM? <Link to="/signup" className="font-semibold text-volt hover:underline">Create an account</Link>
      </p>
    </AuthShell>
  )
}

export function SignUpPage() {
  const { mode, signIn } = useAuth()
  const navigate = useNavigate()
  const { notify } = useToast()
  const [step, setStep] = useState<'details' | 'code'>('details')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const sendCode = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (password !== confirm) { setError('Passwords do not match'); return }
    setBusy(true)
    try {
      await sendVerificationCode(email)
      setStep('code')
      notify('Verification code sent to your email', 'good')
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to send verification code') }
    finally { setBusy(false) }
  }

  const verifyAndCreate = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await createAccount(email, password, code)
      await signIn(email, password)
      notify('Account created successfully', 'good')
      navigate('/')
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to verify code') }
    finally { setBusy(false) }
  }

  const resend = async () => {
    setBusy(true)
    try { await sendVerificationCode(email); notify('A new code has been sent', 'good') }
    catch (err) { setError(err instanceof Error ? err.message : 'Unable to resend code') }
    finally { setBusy(false) }
  }

  return (
    <AuthShell heading="Create your account" subtitle="Start organizing your workspace in minutes.">
      {step === 'details' ? (
        <form onSubmit={sendCode} className="mt-7">
          <label className="mb-4 block">
            <span className="mb-1.5 block text-[11.5px] font-semibold text-ink2">Email address</span>
            <span className="relative block">
              <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input className="input pl-10" type="email" required autoComplete="email" disabled={mode === 'local'} value={email} onChange={e => setEmail(e.target.value)} />
            </span>
          </label>
          <PasswordField value={password} onChange={setPassword} disabled={mode === 'local'} />
          <label className="mb-4 block">
            <span className="mb-1.5 block text-[11.5px] font-semibold text-ink2">Confirm password</span>
            <span className="relative block">
              <LockKeyhole size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input className="input pl-10" type="password" required minLength={6} autoComplete="new-password" disabled={mode === 'local'} value={confirm} onChange={e => setConfirm(e.target.value)} />
            </span>
          </label>
          {mode !== 'local' && (
            <>
              {error && <div className="mb-4 rounded-[9px] border border-bad/30 bg-bad/10 px-3 py-2.5 text-[12px] text-bad">{error}</div>}
              <Button variant="accent" type="submit" className="w-full" disabled={busy}>{busy ? 'Sending code…' : 'Send verification code'}</Button>
            </>
          )}
        </form>
      ) : (
        <form onSubmit={verifyAndCreate} className="mt-7">
          <div className="mb-4 rounded-[9px] border border-line bg-panel2 px-3 py-2.5 text-[12px] text-muted">
            We sent a 6-digit code to <span className="font-semibold text-ink">{email}</span>.
          </div>
          <label className="mb-4 block">
            <span className="mb-1.5 block text-[11.5px] font-semibold text-ink2">Verification code</span>
            <input className="input text-center text-lg tracking-[0.4em]" inputMode="numeric" maxLength={6} required value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} />
          </label>
          {error && <div className="mb-4 rounded-[9px] border border-bad/30 bg-bad/10 px-3 py-2.5 text-[12px] text-bad">{error}</div>}
          <Button variant="accent" type="submit" className="w-full" disabled={busy}>{busy ? 'Verifying…' : 'Verify and create account'}</Button>
          <div className="mt-4 flex items-center justify-between text-[12px]">
            <button type="button" className="text-muted hover:text-volt" onClick={() => { setStep('details'); setError(''); setCode('') }}>Change email</button>
            <button type="button" className="font-semibold text-volt hover:underline" onClick={resend} disabled={busy}>Resend code</button>
          </div>
        </form>
      )}
      <p className="mt-6 text-center text-[12px] text-muted">
        Already have an account? <Link to="/signin" className="font-semibold text-volt hover:underline">Sign in</Link>
      </p>
    </AuthShell>
  )
}
