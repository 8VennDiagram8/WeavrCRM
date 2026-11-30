import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Check, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, Sparkles, Users } from 'lucide-react'
import { BrandMark } from '../components/Sidebar'
import { useAuth } from '../auth/AuthContext'
import { Button } from '../components/ui'

function AuthShell({ children, heading, subtitle }: { children: ReactNode; heading: string; subtitle: string }) {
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
          <span className="tag mb-5"><Sparkles size={12} /> Built for modern teams</span>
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

function LocalNotice() {
  return (
    <div className="mb-5 rounded-[10px] border border-line bg-panel2 p-3.5 text-[12px] leading-relaxed text-muted">
      <div className="mb-1.5 flex items-center gap-2 font-semibold text-warn"><ShieldCheck size={15} /> Supabase is not configured</div>
      Sign in and sign up become available once you add your Supabase URL and anon key. You can still use the workspace with local storage.
      <Link to="/" className="mt-2 flex items-center gap-1 font-semibold text-volt hover:underline">Continue to workspace <ArrowRight size={13} /></Link>
    </div>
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
      {mode === 'local' && <LocalNotice />}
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
  const { mode, signUp } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(''); setNotice('')
    if (password !== confirm) { setError('Passwords do not match'); return }
    setBusy(true)
    try {
      const result = await signUp(email, password)
      if (result.needsConfirmation) setNotice('Check your inbox to confirm your email address, then sign in.')
      else navigate('/')
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to create account') }
    finally { setBusy(false) }
  }

  return (
    <AuthShell heading="Create your account" subtitle="Start organizing your workspace in minutes.">
      {mode === 'local' && <LocalNotice />}
      <form onSubmit={submit} className="mt-7">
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
            {notice && <div className="mb-4 rounded-[9px] border border-good/30 bg-good/10 px-3 py-2.5 text-[12px] text-good">{notice}</div>}
            <Button variant="accent" type="submit" className="w-full" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</Button>
          </>
        )}
      </form>
      <p className="mt-6 text-center text-[12px] text-muted">
        Already have an account? <Link to="/signin" className="font-semibold text-volt hover:underline">Sign in</Link>
      </p>
    </AuthShell>
  )
}
