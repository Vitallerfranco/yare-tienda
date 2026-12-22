import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Minus, Plus, X } from 'lucide-react'
import { useCartStore } from '@/store/cartStore'
import { useSiteConfigStore } from '@/store/siteConfigStore'
import { ProductImage } from '@/components/ui/ProductImage'
import { ButtonLink } from '@/components/ui/Button'
import { formatPrice } from '@/utils/format'

export function CartDrawer() {
  const { isOpen, closeCart, items, setQuantity, removeItem, subtotal } = useCartStore()
  const wholesaleThreshold = useSiteConfigStore((s) => s.config.wholesaleThreshold)

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-50 bg-olive-950/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
          />
          <motion.aside
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-cream shadow-soft"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.3, ease: 'easeOut' }}
            role="dialog"
            aria-modal="true"
            aria-label="Carrito de compras"
          >
            <div className="flex items-center justify-between border-b border-olive-900/10 p-5">
              <h2 className="font-serif text-xl">Tu carrito</h2>
              <button onClick={closeCart} aria-label="Cerrar carrito" className="p-1">
                <X className="h-5 w-5" />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
                <p className="text-olive-900/70">Tu carrito está vacío.</p>
                <ButtonLink to="/productos" variant="outline" onClick={closeCart}>
                  Ver catálogo
                </ButtonLink>
              </div>
            ) : (
              <>
                <ul className="flex-1 overflow-y-auto divide-y divide-olive-900/10 px-5">
                  {items.map((item) => {
                    const unit = item.quantity >= item.wholesaleMinQty ? item.priceWholesale : item.priceRetail
                    return (
                      <li key={`${item.productId}-${item.variant ?? ''}`} className="flex gap-3 py-4">
                        <ProductImage
                          src={item.image}
                          alt={item.name}
                          width={72}
                          height={72}
                          className="h-[72px] w-[72px] shrink-0 rounded-lg object-cover"
                        />
                        <div className="flex flex-1 flex-col">
                          <Link to={`/productos/${item.slug}`} onClick={closeCart} className="text-sm font-medium leading-snug">
                            {item.name}
                          </Link>
                          {item.variant && <span className="text-xs text-olive-900/60">{item.variant}</span>}
                          <div className="mt-auto flex items-center justify-between pt-2">
                            <div className="flex items-center rounded-lg border border-olive-900/20">
                              <button
                                className="p-1.5"
                                aria-label="Restar cantidad"
                                onClick={() => setQuantity(item.productId, item.quantity - 1, item.variant)}
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="w-6 text-center text-sm">{item.quantity}</span>
                              <button
                                className="p-1.5"
                                aria-label="Sumar cantidad"
                                onClick={() => setQuantity(item.productId, item.quantity + 1, item.variant)}
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <span className="text-sm font-medium">{formatPrice(unit * item.quantity)}</span>
                          </div>
                        </div>
                        <button
                          aria-label={`Quitar ${item.name} del carrito`}
                          className="self-start p-1 text-olive-900/40 hover:text-olive-900"
                          onClick={() => removeItem(item.productId, item.variant)}
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </li>
                    )
                  })}
                </ul>

                <div className="border-t border-olive-900/10 p-5">
                  <div className="flex items-center justify-between pb-4">
                    <span className="text-sm text-olive-900/70">Subtotal</span>
                    <span className="font-sans text-xl font-bold">{formatPrice(subtotal(wholesaleThreshold))}</span>
                  </div>
                  <ButtonLink to="/checkout" onClick={closeCart} className="w-full" size="lg">
                    Finalizar pedido
                  </ButtonLink>
                  <p className="pt-3 text-center text-xs text-olive-900/50">
                    El precio final y el envío se confirman por WhatsApp.
                  </p>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
