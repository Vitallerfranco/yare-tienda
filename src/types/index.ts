export interface ProductVariant {
  id: string
  name: string
  stock: number
}

export interface Product {
  id: string
  slug: string
  name: string
  description: string
  materials?: string
  measurements?: string
  careInstructions?: string
  categoryId: string
  images: string[]
  priceRetail: number
  salePrice?: number
  priceWholesale: number
  wholesaleMinQty: number
  stock: number
  variants: ProductVariant[]
  featured: boolean
  active: boolean
  tags: string[]
  createdAt: number
  updatedAt: number
}

export interface Category {
  id: string
  slug: string
  name: string
  image: string
  order: number
}

export type DeliveryMethod = 'envio' | 'retiro' | 'correo'

export type OrderStatus = 'pendiente' | 'confirmado' | 'enviado' | 'entregado' | 'cancelado'

export interface OrderItem {
  productId: string
  name: string
  variant?: string
  quantity: number
  unitPrice: number
  isWholesale: boolean
}

export interface Order {
  id: string
  orderNumber: string
  items: OrderItem[]
  subtotal: number
  discountCode?: string
  discountAmount?: number
  total?: number
  customerName: string
  customerPhone: string
  locality: string
  province: string
  deliveryMethod: DeliveryMethod
  note?: string
  status: OrderStatus
  createdAt: number
  waMessage: string
}

export type DiscountType = 'percent' | 'fixed'

export interface DiscountCode {
  id: string
  code: string
  type: DiscountType
  value: number
  active: boolean
  minSubtotal?: number
  expiresAt?: number
  usageLimit?: number
  usageCount: number
  createdAt: number
}

export interface Testimonial {
  id: string
  name: string
  text: string
  rating: number
  order: number
}

export interface FaqItem {
  id: string
  question: string
  answer: string
  order: number
}

export interface SiteConfig {
  whatsappNumber: string
  instagramUrl: string
  tiktokUrl: string
  wholesaleThreshold: number
  announcementBanner: {
    enabled: boolean
    text: string
  }
  storePaused: {
    enabled: boolean
    message: string
  }
  contactEmail: string
  heroTitle: string
  heroClaim: string
  heroCtaText: string
  aboutTitle: string
  aboutText: string
  aboutImage: string
  shippingText: string
}
