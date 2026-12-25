import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from './AuthContext'
import { useToast } from '../components/Toast'

export function useLogout() {
  const { signOut, isDemo, exitDemo } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()

  return useCallback(async () => {
    if (isDemo) {
      exitDemo()
      navigate('/signin', { replace: true })
      notify('Exited demo workspace', 'good')
      return
    }
    try {
      await signOut()
      navigate('/signin', { replace: true })
      notify('Signed out successfully', 'good')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to sign out', 'bad')
    }
  }, [signOut, isDemo, exitDemo, navigate, notify])
}
