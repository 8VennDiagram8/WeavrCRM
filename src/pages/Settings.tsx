import type { FormEvent } from 'react'
import { Check, LogOut, Moon, Sun, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { isSupabaseConfigured } from '../lib/supabase'
import { useToast } from '../components/Toast'
import { Button, Card, CardHead, Field, PageHead, Tag } from '../components/ui'

export function Settings({ theme, onToggleTheme }: { theme: 'dark' | 'light'; onToggleTheme: () => void }) {
  const { notify } = useToast()
  const { mode, email, signOut } = useAuth()
  const navigate = useNavigate()

  const save = (e: FormEvent) => { e.preventDefault(); notify('Settings saved successfully', 'good') }
  const signOutNow = async () => {
    try { await signOut(); navigate('/signin'); notify('Signed out', 'good') }
    catch (err) { notify(err instanceof Error ? err.message : 'Unable to sign out', 'bad') }
  }

  return (
    <div className="animate-rise">
      <PageHead
        title="Settings"
        subtitle="Configure your workspace and preferences"
        actions={mode === 'supabase' ? <Button size="sm" onClick={signOutNow}><LogOut size={14} /> Sign out</Button> : undefined}
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHead title="Profile" subtitle="Your personal information" />
          <form className="p-5" onSubmit={save}>
            <div className="mb-5 flex items-center gap-3">
              <span className="grid h-14 w-14 place-items-center rounded-[11px] border border-line bg-panel3 text-muted"><UserRound size={24} /></span>
              <div>
                <div className="text-[12.5px] font-semibold">Profile photo</div>
                <div className="text-[11px] text-muted">Profile picture</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="First name"><input className="input" /></Field>
              <Field label="Last name"><input className="input" /></Field>
            </div>
            <Field label="Email address"><input className="input" type="email" defaultValue={email ?? ''} /></Field>
            <Field label="Role"><select className="input" defaultValue=""><option value="">Select a role</option><option>Sales Manager</option><option>Sales Representative</option><option>Administrator</option></select></Field>
            <Button variant="accent" size="sm" type="submit"><Check size={14} /> Save changes</Button>
          </form>
        </Card>

        <Card>
          <CardHead title="Workspace" subtitle="General preferences" />
          <form className="p-5" onSubmit={save}>
            <Field label="Workspace name"><input className="input" /></Field>
            <Field label="Currency"><select className="input" defaultValue="USD"><option value="USD">USD ($)</option><option value="EUR">EUR (€)</option><option value="GBP">GBP (£)</option><option value="KES">KES (KSh)</option></select></Field>
            <Field label="Time zone"><select className="input" defaultValue="EAT"><option value="EAT">(GMT+3) East Africa</option><option value="ET">(GMT-5) Eastern Time</option><option value="UTC">(GMT+0) UTC</option></select></Field>
            <div className="mb-4">
              <span className="mb-1.5 block text-[11.5px] font-semibold text-ink2">Appearance</span>
              <button type="button" onClick={onToggleTheme} className="flex w-full items-center gap-3 rounded-[9px] border border-line bg-panel2 p-3 text-left hover:border-line-strong">
                <span className="grid h-9 w-9 place-items-center rounded-[9px] border border-line bg-panel3 text-volt">{theme === 'dark' ? <Moon size={16} /> : <Sun size={16} />}</span>
                <span className="min-w-0">
                  <span className="block text-xs font-semibold">Dark mode</span>
                  <span className="block text-[10.5px] text-muted">Currently using {theme} theme</span>
                </span>
                <span className={`ml-auto rounded-full px-2 py-1 text-[10px] font-bold ${theme === 'dark' ? 'bg-volt/10 text-volt' : 'bg-warn/10 text-warn'}`}>{theme === 'dark' ? 'On' : 'Off'}</span>
              </button>
            </div>
            <Button variant="accent" size="sm" type="submit"><Check size={14} /> Save settings</Button>
          </form>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHead title="Notifications" subtitle="Choose what you want to hear about" right={<Tag tone={isSupabaseConfigured ? 'green' : 'gray'}>{isSupabaseConfigured ? 'Supabase connected' : 'Local storage mode'}</Tag>} />
        <div className="flex flex-col gap-1 p-4">
          {[
            ['Email notifications', 'Get updates via email', true],
            ['Deal updates', 'When a deal changes stage', true],
            ['Task reminders', 'Before tasks are due', true],
            ['Weekly digest', 'Summary every Monday', false],
          ].map(([title, desc, enabled]) => (
            <label key={String(title)} className="flex cursor-pointer items-center gap-3 rounded-[9px] px-3 py-3 hover:bg-volt/[0.06]">
              <span className="min-w-0">
                <span className="block text-[12.5px] font-semibold">{title}</span>
                <span className="block text-[10.5px] text-muted">{desc}</span>
              </span>
              <input type="checkbox" className="checkbox ml-auto" defaultChecked={Boolean(enabled)} />
            </label>
          ))}
        </div>
      </Card>
    </div>
  )
}
