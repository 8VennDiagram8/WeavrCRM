import { createContext, useContext, useState, type ReactNode } from 'react'
import { AlertTriangle, Check } from 'lucide-react'
import { uid } from '../lib/utils'

type Tone = 'accent' | 'good' | 'bad'
interface ToastItem { id: string; message: string; tone: Tone }
interface ToastApi { notify: (message: string, tone?: Tone) => void }

const ToastContext = createContext<ToastApi | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  const notify = (message: string, tone: Tone = 'accent') => {
    const id = uid()
    setToasts(prev => [...prev, { id, message, tone }])
    window.setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3300)
  }

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[200] flex w-[min(340px,calc(100vw-32px))] flex-col gap-2">
        {toasts.map(t => (
          <div
            key={t.id}
            className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-line-strong bg-panel2 px-4 py-3 text-[12.5px] shadow-2xl"
            style={{ borderLeftWidth: 3, borderLeftColor: t.tone === 'bad' ? 'var(--bad)' : t.tone === 'good' ? 'var(--good)' : 'var(--accent)' }}
          >
            <span className={t.tone === 'bad' ? 'text-bad' : t.tone === 'good' ? 'text-good' : 'text-volt'}>
              {t.tone === 'bad' ? <AlertTriangle size={16} /> : <Check size={16} />}
            </span>
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside ToastProvider')
  return ctx
}
