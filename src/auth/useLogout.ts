import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from './AuthContext'
import { useToast } from '../components/Toast'

export function useLogout() {
  const { signOut } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()

  return useCallback(async () => {
    try {
      await signOut()
      navigate('/signin', { replace: true })
      notify('Signed out successfully', 'good')
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to sign out', 'bad')
    }
  }, [signOut, navigate, notify])
}
