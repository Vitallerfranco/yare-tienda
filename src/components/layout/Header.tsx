import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, Search, ShoppingBag, X } from 'lucide-react'
import { useCartStore } from '@/store/cartStore'
import logo from '@/assets/yare-logo-navidad.png'

const NAV_LINKS = [
  { to: '/productos', label: 'Catálogo' },
  { to: '/productos?categoria=mates', label: 'Mates' },
  { to: '/productos?categoria=materas', label: 'Materas' },
  { to: '/mayoristas', label: 'Mayoristas' },
  { to: '/nosotros', label: 'Nosotros' },
]

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const openCart = useCartStore((s) => s.openCart)
  const totalQuantity = useCartStore((s) => s.totalQuantity())

  return (
    <header className="sticky top-0 z-40 border-b border-olive-900/10 bg-cream/95 backdrop-blur">
      <div className="container-yare flex h-20 items-center justify-between">
        <button
          className="p-2 -ml-2 md:hidden"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>

        <Link to="/" className="flex items-center" aria-label="Yaré — Inicio">
          <img src={logo} alt="Yaré" className="h-12 w-12 object-contain" />
        </Link>

        <nav className="hidden md:flex items-center gap-8" aria-label="Navegación principal">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `text-sm font-medium tracking-wide transition-colors hover:text-bronze ${
                  isActive ? 'text-bronze' : 'text-olive-900'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <Link to="/productos" className="p-2" aria-label="Buscar productos">
            <Search className="h-5 w-5" />
          </Link>
          <button className="relative p-2" onClick={openCart} aria-label="Abrir carrito">
            <ShoppingBag className="h-5 w-5" />
            {totalQuantity > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-bronze px-1 text-[10px] font-semibold text-olive-950">
                {totalQuantity}
              </span>
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="md:hidden border-t border-olive-900/10 bg-cream" aria-label="Navegación móvil">
          <div className="container-yare flex flex-col py-4">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className="py-3 text-sm font-medium border-b border-olive-900/5 last:border-0"
              >
                {link.label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  )
}
