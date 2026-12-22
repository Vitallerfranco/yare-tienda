import { useEffect, useRef } from 'react'
import { useLocation, useParams, Navigate } from 'react-router-dom'
import { CheckCircle2, MessageCircle } from 'lucide-react'
import { SEO } from '@/components/SEO'
import { ButtonAnchor, ButtonLink } from '@/components/ui/Button'
import { useCartStore } from '@/store/cartStore'
import { buildWhatsAppUrl } from '@/utils/whatsapp'

interface LocationState {
  waMessage: string
  whatsappNumber: string
}

export default function PedidoConfirmado() {
  const { orderId } = useParams<{ orderId: string }>()
  const location = useLocation()
  const state = location.state as LocationState | null
  const clearCart = useCartStore((s) => s.clear)
  const openedRef = useRef(false)

  const waUrl = state ? buildWhatsAppUrl(state.whatsappNumber, state.waMessage) : ''

  useEffect(() => {
    if (!state) return
    clearCart()
    if (!openedRef.current) {
      openedRef.current = true
      window.open(waUrl, '_blank', 'noopener,noreferrer')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!state?.waMessage) {
    return <Navigate to="/" replace />
  }

  return (
    <div className="container-yare flex flex-col items-center gap-5 py-24 text-center">
      <SEO title="Pedido confirmado" description="Tu pedido fue registrado con éxito." noIndex />
      <CheckCircle2 className="h-14 w-14 text-bronze" />
      <h1 className="font-serif text-3xl">¡Pedido registrado!</h1>
      <p className="max-w-md text-olive-900/70">
        Tu pedido <span className="font-semibold">#{orderId?.replace('local-', 'YR-')}</span> quedó
        guardado. Se abrió WhatsApp en otra pestaña para que nos envíes el detalle y coordinemos el
        pago y la entrega.
      </p>
      <p className="max-w-md text-xs text-olive-900/50">
        Si no se abrió ninguna ventana (el navegador pudo bloquear el popup), tocá el botón de abajo.
      </p>
      <ButtonAnchor href={waUrl} target="_blank" rel="noreferrer" size="lg">
        <MessageCircle className="h-4 w-4" /> Abrir WhatsApp
      </ButtonAnchor>
      <ButtonLink to="/productos" variant="ghost">
        Seguir comprando
      </ButtonLink>
    </div>
  )
}
