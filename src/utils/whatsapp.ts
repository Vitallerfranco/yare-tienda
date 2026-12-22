import type { CartItem } from '@/store/cartStore'
import type { DeliveryMethod } from '@/types'
import { formatPrice } from './format'

const DELIVERY_LABELS: Record<DeliveryMethod, string> = {
  envio: 'Envío a domicilio',
  retiro: 'Retiro a coordinar',
  correo: 'Sucursal de correo',
}

export interface WhatsAppMessageInput {
  items: CartItem[]
  wholesaleThreshold: number
  subtotal: number
  discountCode?: string
  discountAmount?: number
  total?: number
  deliveryMethod: DeliveryMethod
  locality: string
  province: string
  customerName: string
  customerPhone: string
  note?: string
  orderNumber: string
}

export function buildOrderMessage(input: WhatsAppMessageInput): string {
  const lines = input.items.map((item) => {
    const unit = item.quantity >= item.wholesaleMinQty ? item.priceWholesale : item.priceRetail
    const variant = item.variant ? ` (${item.variant})` : ''
    return `• ${item.quantity}x ${item.name}${variant} — ${formatPrice(unit * item.quantity)}`
  })

  const totalsLines = input.discountAmount
    ? [
        `Subtotal: ${formatPrice(input.subtotal)}`,
        `Descuento (${input.discountCode}): -${formatPrice(input.discountAmount)}`,
        `Total: ${formatPrice(input.total ?? input.subtotal - input.discountAmount)}`,
      ]
    : [`Subtotal: ${formatPrice(input.subtotal)}`]

  return [
    '¡Hola Yaré! 🧉 Quiero hacer este pedido:',
    '',
    ...lines,
    '',
    ...totalsLines,
    `Entrega: ${DELIVERY_LABELS[input.deliveryMethod]} — ${input.locality}, ${input.province}`,
    `Nombre: ${input.customerName}`,
    `Teléfono: ${input.customerPhone}`,
    `Nota: ${input.note?.trim() || '—'}`,
    '',
    `Pedido #${input.orderNumber}`,
  ].join('\n')
}

export function buildWhatsAppUrl(phoneNumber: string, message: string): string {
  const cleanPhone = phoneNumber.replace(/[^0-9]/g, '')
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`
}

export function buildProductInquiryMessage(productName: string, url: string): string {
  return `¡Hola Yaré! 🧉 Quería consultar por este producto: ${productName}\n${url}`
}
