import { useState, type FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { ZodError } from 'zod'
import { SEO } from '@/components/SEO'
import { Button, ButtonLink } from '@/components/ui/Button'
import { ProductImage } from '@/components/ui/ProductImage'
import { useCartStore } from '@/store/cartStore'
import { useSiteConfigStore } from '@/store/siteConfigStore'
import { formatPrice } from '@/utils/format'
import { checkoutSchema } from '@/lib/validation'
import { createOrder, generateOrderNumber, isOnCooldown, startCooldown } from '@/lib/firebase/orders'
import { validateDiscountCode, registerDiscountCodeUsage } from '@/lib/firebase/discounts'
import { buildOrderMessage } from '@/utils/whatsapp'
import type { DeliveryMethod, DiscountCode } from '@/types'

const DELIVERY_OPTIONS: { value: DeliveryMethod; label: string }[] = [
  { value: 'envio', label: 'Envío a domicilio' },
  { value: 'retiro', label: 'Retiro a coordinar' },
  { value: 'correo', label: 'Sucursal de correo' },
]

export default function Checkout() {
  const navigate = useNavigate()
  const { items, subtotal } = useCartStore()
  const config = useSiteConfigStore((s) => s.config)
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('envio')
  const [discountInput, setDiscountInput] = useState('')
  const [appliedDiscount, setAppliedDiscount] = useState<DiscountCode | null>(null)
  const [discountAmount, setDiscountAmount] = useState(0)
  const [discountMessage, setDiscountMessage] = useState('')
  const [applyingDiscount, setApplyingDiscount] = useState(false)

  const subtotalValue = subtotal(config.wholesaleThreshold)
  const total = Math.max(0, subtotalValue - discountAmount)

  async function handleApplyDiscount() {
    setApplyingDiscount(true)
    setDiscountMessage('')
    try {
      const result = await validateDiscountCode(discountInput, subtotalValue)
      if (result.valid && result.discount) {
        setAppliedDiscount(result.discount)
        setDiscountAmount(result.discountAmount ?? 0)
      } else {
        setAppliedDiscount(null)
        setDiscountAmount(0)
      }
      setDiscountMessage(result.message)
    } finally {
      setApplyingDiscount(false)
    }
  }

  function handleRemoveDiscount() {
    setAppliedDiscount(null)
    setDiscountAmount(0)
    setDiscountMessage('')
    setDiscountInput('')
  }

  if (items.length === 0) {
    return (
      <div className="container-yare flex flex-col items-center gap-4 py-24 text-center">
        <p className="text-olive-900/70">Tu carrito está vacío.</p>
        <ButtonLink to="/productos">Ver catálogo</ButtonLink>
      </div>
    )
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setFormError('')
    setErrors({})

    const formData = new FormData(e.currentTarget)
    const values = {
      customerName: String(formData.get('customerName') ?? ''),
      customerPhone: String(formData.get('customerPhone') ?? ''),
      locality: String(formData.get('locality') ?? ''),
      province: String(formData.get('province') ?? ''),
      deliveryMethod,
      note: String(formData.get('note') ?? ''),
      honeypot: String(formData.get('website') ?? ''),
    }

    const result = checkoutSchema.safeParse(values)
    if (!result.success) {
      const fieldErrors: Record<string, string> = {}
      const zodErr = result.error as ZodError
      for (const issue of zodErr.issues) {
        fieldErrors[String(issue.path[0])] = issue.message
      }
      setErrors(fieldErrors)
      return
    }

    if (isOnCooldown()) {
      setFormError('Ya enviaste un pedido hace instantes. Esperá unos segundos y volvé a intentar.')
      return
    }

    setSubmitting(true)
    try {
      const orderNumber = generateOrderNumber()
      const waMessage = buildOrderMessage({
        items,
        wholesaleThreshold: config.wholesaleThreshold,
        subtotal: subtotalValue,
        discountCode: appliedDiscount?.code,
        discountAmount: discountAmount || undefined,
        total,
        deliveryMethod: result.data.deliveryMethod,
        locality: result.data.locality,
        province: result.data.province,
        customerName: result.data.customerName,
        customerPhone: result.data.customerPhone,
        note: result.data.note,
        orderNumber,
      })

      const orderId = await createOrder({
        orderNumber,
        items: items.map((i) => ({
          productId: i.productId,
          name: i.name,
          variant: i.variant,
          quantity: i.quantity,
          unitPrice: i.quantity >= i.wholesaleMinQty ? i.priceWholesale : i.priceRetail,
          isWholesale: i.quantity >= i.wholesaleMinQty,
        })),
        subtotal: subtotalValue,
        discountCode: appliedDiscount?.code,
        discountAmount: discountAmount || undefined,
        total,
        customerName: result.data.customerName,
        customerPhone: result.data.customerPhone,
        locality: result.data.locality,
        province: result.data.province,
        deliveryMethod: result.data.deliveryMethod,
        note: result.data.note,
        status: 'pendiente',
        createdAt: Date.now(),
        waMessage,
      })

      if (appliedDiscount) {
        await registerDiscountCodeUsage(appliedDiscount.id, appliedDiscount.usageCount)
      }

      startCooldown()
      navigate(`/pedido-confirmado/${orderId}`, { state: { waMessage, whatsappNumber: config.whatsappNumber } })
    } catch {
      setFormError('No pudimos registrar tu pedido. Intentá de nuevo en unos segundos.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container-yare py-10 sm:py-14">
      <SEO title="Finalizar pedido" description="Completá tus datos para coordinar tu pedido por WhatsApp." noIndex />
      <h1 className="font-serif text-3xl sm:text-4xl">Finalizar pedido</h1>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {/* Honeypot field, hidden from real users */}
          <div className="absolute left-[-9999px]" aria-hidden="true">
            <label htmlFor="website">No completar</label>
            <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
          </div>

          <div>
            <label htmlFor="customerName" className="mb-1 block text-sm font-medium">Nombre y apellido</label>
            <input
              id="customerName"
              name="customerName"
              type="text"
              required
              className="w-full rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2.5 outline-none focus:border-bronze"
            />
            {errors.customerName && <p className="mt-1 text-xs text-red-600">{errors.customerName}</p>}
          </div>

          <div>
            <label htmlFor="customerPhone" className="mb-1 block text-sm font-medium">Teléfono</label>
            <input
              id="customerPhone"
              name="customerPhone"
              type="tel"
              placeholder="11 1234 5678"
              required
              className="w-full rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2.5 outline-none focus:border-bronze"
            />
            {errors.customerPhone && <p className="mt-1 text-xs text-red-600">{errors.customerPhone}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="locality" className="mb-1 block text-sm font-medium">Localidad</label>
              <input
                id="locality"
                name="locality"
                type="text"
                required
                className="w-full rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2.5 outline-none focus:border-bronze"
              />
              {errors.locality && <p className="mt-1 text-xs text-red-600">{errors.locality}</p>}
            </div>
            <div>
              <label htmlFor="province" className="mb-1 block text-sm font-medium">Provincia</label>
              <input
                id="province"
                name="province"
                type="text"
                required
                className="w-full rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2.5 outline-none focus:border-bronze"
              />
              {errors.province && <p className="mt-1 text-xs text-red-600">{errors.province}</p>}
            </div>
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-medium">Método de entrega</legend>
            <div className="space-y-2">
              {DELIVERY_OPTIONS.map((opt) => (
                <label key={opt.value} className="flex items-center gap-2 text-sm">
                  <input
                    type="radio"
                    name="deliveryMethodRadio"
                    checked={deliveryMethod === opt.value}
                    onChange={() => setDeliveryMethod(opt.value)}
                    className="accent-bronze"
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="note" className="mb-1 block text-sm font-medium">Nota (opcional)</label>
            <textarea
              id="note"
              name="note"
              rows={3}
              className="w-full rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2.5 outline-none focus:border-bronze"
            />
          </div>

          {formError && <p className="text-sm text-red-600">{formError}</p>}

          <Button type="submit" size="lg" disabled={submitting} className="w-full">
            {submitting ? 'Enviando...' : 'Enviar pedido por WhatsApp'}
          </Button>
          <p className="text-center text-xs text-olive-900/50">
            El precio final y el envío se confirman por WhatsApp.
          </p>
        </form>

        <aside className="h-fit rounded-xl bg-beige/30 p-5">
          <h2 className="font-serif text-xl">Tu pedido</h2>
          <ul className="mt-4 space-y-3">
            {items.map((item) => {
              const unit = item.quantity >= item.wholesaleMinQty ? item.priceWholesale : item.priceRetail
              return (
                <li key={`${item.productId}-${item.variant ?? ''}`} className="flex gap-3">
                  <ProductImage src={item.image} alt={item.name} className="h-14 w-14 shrink-0 rounded-lg object-cover" />
                  <div className="flex-1 text-sm">
                    <p className="font-medium leading-snug">{item.name}</p>
                    <p className="text-olive-900/60">{item.quantity} x {formatPrice(unit)}</p>
                  </div>
                  <span className="text-sm font-medium">{formatPrice(unit * item.quantity)}</span>
                </li>
              )
            })}
          </ul>
          <div className="mt-4 border-t border-olive-900/10 pt-4">
            <label htmlFor="discountCode" className="mb-1 block text-sm font-medium">¿Tenés un código de descuento?</label>
            {appliedDiscount ? (
              <div className="flex items-center justify-between rounded-lg bg-bronze/10 px-3 py-2 text-sm">
                <span className="font-mono font-medium text-bronze">{appliedDiscount.code}</span>
                <button type="button" onClick={handleRemoveDiscount} className="text-xs text-olive-900/60 hover:text-red-600">
                  Quitar
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  id="discountCode"
                  value={discountInput}
                  onChange={(e) => setDiscountInput(e.target.value)}
                  placeholder="Código"
                  className="flex-1 rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2 text-sm outline-none focus:border-bronze"
                />
                <Button type="button" variant="outline" onClick={handleApplyDiscount} disabled={applyingDiscount || !discountInput.trim()}>
                  {applyingDiscount ? '...' : 'Aplicar'}
                </Button>
              </div>
            )}
            {discountMessage && (
              <p className={`mt-1 text-xs ${appliedDiscount ? 'text-green-700' : 'text-red-600'}`}>{discountMessage}</p>
            )}
          </div>

          <div className="mt-4 space-y-1.5 border-t border-olive-900/10 pt-4">
            <div className="flex items-center justify-between text-sm text-olive-900/70">
              <span>Subtotal</span>
              <span>{formatPrice(subtotalValue)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex items-center justify-between text-sm text-bronze">
                <span>Descuento</span>
                <span>-{formatPrice(discountAmount)}</span>
              </div>
            )}
            <div className="flex items-center justify-between pt-1">
              <span className="font-medium">Total</span>
              <span className="font-sans text-xl font-bold">{formatPrice(total)}</span>
            </div>
          </div>
          <Link to="/productos" className="mt-3 inline-block text-xs text-olive-900/60 hover:text-bronze">
            ← Seguir comprando
          </Link>
        </aside>
      </div>
    </div>
  )
}
