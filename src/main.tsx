import { StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AuthProvider, useAuth } from './auth/AuthContext'
import { ToastProvider } from './components/Toast'
import { StoreProvider } from './data/store'
import './index.css'

/** Remount the store when entering/leaving demo so the two datasets never mix. */
function StoreScope({ children }: { children: ReactNode }) {
  const { isDemo } = useAuth()
  return <StoreProvider key={isDemo ? 'demo' : 'workspace'}>{children}</StoreProvider>
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <StoreScope>
            <App />
          </StoreScope>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  </StrictMode>,
)
