import { useEffect, useState, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './auth/AuthContext'
import { BrandMark, Sidebar } from './components/Sidebar'
import { DemoBanner } from './components/DemoBanner'
import { FloatingMenu } from './components/FloatingMenu'
import { LoginPromo } from './components/LoginPromo'
import { Topbar } from './components/Topbar'
import { Home } from './pages/Home'
import { Inbox } from './pages/Inbox'
import { Dashboard } from './pages/Dashboard'
import { Tasks } from './pages/Tasks'
import { Chat } from './pages/Chat'
import { Training } from './pages/Training'
import { Contacts } from './pages/Contacts'
import { Leads } from './pages/Leads'
import { Appointments } from './pages/Appointments'
import { Reports } from './pages/Reports'
import { Budgets } from './pages/Budgets'
import { Settings } from './pages/Settings'
import { Account } from './pages/Account'
import { FounderDashboard } from './pages/FounderDashboard'
import { AllUsers } from './pages/AllUsers'
import { UserFeedback } from './pages/UserFeedback'
import { AdminControl } from './pages/AdminControl'
import { SignInPage, SignUpPage } from './pages/Auth'
import { useIsAdmin } from './lib/admin'

const PAGES: Record<string, () => ReactNode> = {
  home: Home, inbox: Inbox, dashboard: Dashboard, tasks: Tasks,
  chat: Chat, training: Training, contacts: Contacts, leads: Leads,
  appointments: Appointments, reports: Reports, budgets: Budgets,
  'founder-dashboard': FounderDashboard, 'all-users': AllUsers, 'user-feedback': UserFeedback,
  'admin': AdminControl, account: Account,
}

export default function App() {
  const { pathname } = useLocation()
  const route = pathname.replace('/', '') || 'home'
  const { mode, session, loading: authLoading, isDemo, justSignedIn, dismissWelcome } = useAuth()
  const isAdmin = useIsAdmin()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [theme, setTheme] = useState<'dark' | 'light'>(() =>
    localStorage.getItem('weavrcrm_theme') === 'light' ? 'light' : 'dark',
  )

  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light')
    localStorage.setItem('weavrcrm_theme', theme)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#090b07' : '#f4f6ef')
  }, [theme])

  if (authLoading) {
    return (
      <div className="relative z-[1] grid min-h-screen place-items-center">
        <div className="flex flex-col items-center gap-4">
          <BrandMark />
          <span className="text-[12px] text-muted">Loading your workspace…</span>
        </div>
      </div>
    )
  }

  const isAuthRoute = route === 'signin' || route === 'signup'
  if (mode === 'supabase' && !session && !isDemo && !isAuthRoute) return <Navigate to="/signin" replace />
  if ((session || isDemo) && isAuthRoute) return <Navigate to="/" replace />
  if (isAuthRoute) return route === 'signup' ? <SignUpPage /> : <SignInPage />
  if (route === 'admin' && !isAdmin) return <Navigate to="/" replace />

  const Page = PAGES[route] ?? Home
  const toggleTheme = () => setTheme(t => (t === 'dark' ? 'light' : 'dark'))

  return (
    <div className="relative z-[1] flex h-screen">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      {sidebarOpen && (
        <div className="fixed inset-0 z-[25] bg-black/60 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onMenu={() => setSidebarOpen(true)}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
        {isDemo && <DemoBanner />}
        <main className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6" key={route}>
          {route === 'settings' ? <Settings theme={theme} onToggleTheme={toggleTheme} /> : <Page />}
        </main>
      </div>
      {justSignedIn && <LoginPromo onClose={dismissWelcome} />}
      {route !== 'chat' && <FloatingMenu />}
    </div>
  )
}
