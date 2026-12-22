import { useEffect, useState } from 'react'
import type { User } from 'firebase/auth'
import { subscribeToAuth, isAdminUser, firebaseEnabled } from '@/lib/firebase/auth'

interface AdminAuthState {
  user: User | null
  isAdmin: boolean
  loading: boolean
  firebaseEnabled: boolean
}

export function useAdminAuth(): AdminAuthState {
  const [state, setState] = useState<AdminAuthState>({
    user: null,
    isAdmin: false,
    loading: true,
    firebaseEnabled,
  })

  useEffect(() => {
    const unsubscribe = subscribeToAuth(async (user) => {
      if (!user) {
        setState({ user: null, isAdmin: false, loading: false, firebaseEnabled })
        return
      }
      const admin = await isAdminUser(user)
      setState({ user, isAdmin: admin, loading: false, firebaseEnabled })
    })
    return unsubscribe
  }, [])

  return state
}
