import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { signIn } from '@/lib/firebase/auth'
import { useAdminAuth } from '@/hooks/useAdminAuth'
import { Button } from '@/components/ui/Button'
import { SEO } from '@/components/SEO'
import logo from '@/assets/yare-logo-navidad.png'

export default function AdminLogin() {
  const { user, isAdmin, loading } = useAdminAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!loading && user && isAdmin) {
    return <Navigate to="/admin" replace />
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await signIn(email, password)
    } catch {
      setError('Email o contraseña incorrectos.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-olive-950 p-6">
      <SEO title="Ingreso al panel" description="Acceso al panel de administración de Yaré." noIndex />
      <div className="w-full max-w-sm rounded-2xl bg-cream p-8 shadow-soft">
        <img src={logo} alt="Yaré" className="mx-auto h-14 w-14 object-contain" />
        <h1 className="mt-4 text-center font-serif text-2xl">Panel de administración</h1>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium">Email</label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-olive-900/20 bg-white/60 px-3 py-2.5 outline-none focus:border-bronze"
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium">Contraseña</label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-olive-900/20 bg-white/60 px-3 py-2.5 outline-none focus:border-bronze"
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? 'Ingresando...' : 'Ingresar'}
          </Button>
        </form>
      </div>
    </div>
  )
}
