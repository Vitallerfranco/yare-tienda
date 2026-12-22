import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Package, Tags, ClipboardList, FileText, Settings, LogOut, Percent, Menu, X, ExternalLink,
} from 'lucide-react'
import { signOut } from '@/lib/firebase/auth'
import { auth } from '@/lib/firebase/config'
import logo from '@/assets/yare-logo-navidad.png'

const NAV_ITEMS = [
  { to: '/admin', label: 'Resumen', icon: LayoutDashboard, end: true },
  { to: '/admin/productos', label: 'Productos', icon: Package },
  { to: '/admin/categorias', label: 'Categorías', icon: Tags },
  { to: '/admin/pedidos', label: 'Pedidos', icon: ClipboardList },
  { to: '/admin/descuentos', label: 'Descuentos', icon: Percent },
  { to: '/admin/contenido', label: 'Contenido', icon: FileText },
  { to: '/admin/configuracion', label: 'Configuración', icon: Settings },
]

function SidebarContent({ onNavigate, onClose }: { onNavigate?: () => void; onClose?: () => void }) {
  return (
    <>
      <div className="flex items-center justify-between gap-3 border-b border-olive-900/10 p-5">
        <div className="flex items-center gap-3">
          <img src={logo} alt="Yaré" className="h-9 w-9 object-contain" />
          <span className="font-serif text-lg">Yaré Admin</span>
        </div>
        {onClose && (
          <button onClick={onClose} className="rounded-lg p-1 text-olive-900/60 hover:bg-olive-900/10" aria-label="Cerrar menú">
            <X className="h-5 w-5" />
          </button>
        )}
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive ? 'bg-olive-900 text-cream' : 'text-olive-900/80 hover:bg-olive-900/10'
              }`
            }
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <a
        href="/"
        target="_blank"
        rel="noreferrer"
        className="flex items-center gap-3 border-t border-olive-900/10 px-5 py-3 text-sm text-olive-900/70 hover:text-bronze"
      >
        <ExternalLink className="h-4 w-4" /> Ver tienda
      </a>
      <button
        onClick={() => signOut()}
        className="flex items-center gap-3 border-t border-olive-900/10 px-5 py-4 text-sm text-olive-900/70 hover:text-bronze"
      >
        <LogOut className="h-4 w-4" /> Cerrar sesión
      </button>
    </>
  )
}

export function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const currentLabel = [...NAV_ITEMS].reverse().find((item) => location.pathname.startsWith(item.to))?.label ?? 'Admin'

  return (
    <div className="flex min-h-screen bg-beige/20">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-olive-900/10 bg-cream sm:flex">
        <SidebarContent />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex sm:hidden">
          <div className="absolute inset-0 bg-olive-950/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative flex h-full w-72 max-w-[80vw] flex-col bg-cream shadow-xl">
            <SidebarContent onNavigate={() => setMobileOpen(false)} onClose={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-olive-900/10 bg-cream px-4 py-3 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-1.5 text-olive-900/70 hover:bg-olive-900/10 sm:hidden"
              aria-label="Abrir menú"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="font-serif text-lg sm:hidden">{currentLabel}</span>
          </div>
          <p className="hidden truncate text-sm text-olive-900/50 sm:block">
            {auth?.currentUser?.email}
          </p>
        </header>

        <main className="flex-1 p-5 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
