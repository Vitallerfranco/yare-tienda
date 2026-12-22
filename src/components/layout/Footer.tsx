import { Link } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import { useSiteConfigStore } from '@/store/siteConfigStore'
import { InstagramIcon, TikTokIcon } from '@/components/ui/SocialIcons'
import logo from '@/assets/yare-logo-navidad.png'

export function Footer() {
  const config = useSiteConfigStore((s) => s.config)

  return (
    <footer className="paper-texture bg-olive-950 text-cream">
      <div className="container-yare grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <img src={logo} alt="Yaré" className="h-14 w-14 object-contain" />
          <p className="mt-4 max-w-xs font-serif text-lg italic text-cream/80">
            Calidad, diseño y buenos momentos.
          </p>
          <div className="mt-5 flex gap-3">
            <a
              href={config.instagramUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram de Yaré"
              className="rounded-full border border-cream/25 p-2 transition-colors hover:border-bronze hover:text-bronze"
            >
              <InstagramIcon className="h-4 w-4" />
            </a>
            <a
              href={config.tiktokUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="TikTok de Yaré"
              className="rounded-full border border-cream/25 p-2 transition-colors hover:border-bronze hover:text-bronze"
            >
              <TikTokIcon className="h-4 w-4" />
            </a>
            <a
              href={`https://wa.me/${config.whatsappNumber.replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp de Yaré"
              className="rounded-full border border-cream/25 p-2 transition-colors hover:border-bronze hover:text-bronze"
            >
              <MessageCircle className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-bronze">Categorías</h3>
          <ul className="mt-4 space-y-2 text-sm text-cream/75">
            <li><Link to="/productos?categoria=mates" className="hover:text-cream">Mates</Link></li>
            <li><Link to="/productos?categoria=materas" className="hover:text-cream">Materas</Link></li>
            <li><Link to="/productos?categoria=combos" className="hover:text-cream">Combos</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-bronze">Ayuda</h3>
          <ul className="mt-4 space-y-2 text-sm text-cream/75">
            <li><Link to="/envios-y-entregas" className="hover:text-cream">Envíos y entregas</Link></li>
            <li><Link to="/preguntas-frecuentes" className="hover:text-cream">Preguntas frecuentes</Link></li>
            <li><Link to="/mayoristas" className="hover:text-cream">Mayoristas</Link></li>
            <li><Link to="/contacto" className="hover:text-cream">Contacto</Link></li>
            <li><Link to="/nosotros" className="hover:text-cream">Sobre Yaré</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-bronze">Medios de pago</h3>
          <ul className="mt-4 space-y-2 text-sm text-cream/75">
            <li>Transferencia bancaria</li>
            <li>Efectivo contra entrega</li>
          </ul>
          <p className="mt-4 text-xs text-cream/50">
            El pago y el envío se coordinan por WhatsApp una vez confirmado el pedido.
          </p>
        </div>
      </div>

      <div className="border-t border-cream/10 py-5">
        <div className="container-yare flex flex-col items-center justify-between gap-2 text-xs text-cream/50 sm:flex-row">
          <p>© {new Date().getFullYear()} Yaré. Todos los derechos reservados.</p>
          <p>Hecho en Argentina 🧉</p>
        </div>
      </div>
    </footer>
  )
}
