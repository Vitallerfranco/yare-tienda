import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAdminAuth } from '@/hooks/useAdminAuth'

export function AdminGuard({ children }: { children: ReactNode }) {
  const { user, isAdmin, loading, firebaseEnabled } = useAdminAuth()

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center text-olive-900/50">Cargando...</div>
  }

  if (!firebaseEnabled) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-cream p-6 text-center">
        <p className="max-w-md text-olive-900">
          El panel de administración necesita que Firebase esté configurado (variables{' '}
          <code className="rounded bg-olive-900/10 px-1">VITE_FIREBASE_*</code>). Revisá el README.
        </p>
      </div>
    )
  }

  if (!user || !isAdmin) {
    return <Navigate to="/admin/login" replace />
  }

  return <>{children}</>
}
