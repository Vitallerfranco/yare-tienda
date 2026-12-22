import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Product } from '@/types'

export interface CartItem {
  productId: string
  slug: string
  name: string
  image: string
  variant?: string
  priceRetail: number
  priceWholesale: number
  wholesaleMinQty: number
  quantity: number
}

interface CartState {
  items: CartItem[]
  isOpen: boolean
  openCart: () => void
  closeCart: () => void
  addItem: (product: Product, quantity?: number, variant?: string) => void
  removeItem: (productId: string, variant?: string) => void
  setQuantity: (productId: string, quantity: number, variant?: string) => void
  clear: () => void
  totalQuantity: () => number
  subtotal: (wholesaleThreshold: number) => number
  itemUnitPrice: (item: CartItem, wholesaleThreshold: number) => number
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      addItem: (product, quantity = 1, variant) =>
        set((state) => {
          const existing = state.items.find(
            (i) => i.productId === product.id && i.variant === variant,
          )
          if (existing) {
            return {
              items: state.items.map((i) =>
                i === existing ? { ...i, quantity: i.quantity + quantity } : i,
              ),
              isOpen: true,
            }
          }
          return {
            items: [
              ...state.items,
              {
                productId: product.id,
                slug: product.slug,
                name: product.name,
                image: product.images[0] ?? '',
                variant,
                priceRetail: product.salePrice ?? product.priceRetail,
                priceWholesale: product.priceWholesale,
                wholesaleMinQty: product.wholesaleMinQty,
                quantity,
              },
            ],
            isOpen: true,
          }
        }),
      removeItem: (productId, variant) =>
        set((state) => ({
          items: state.items.filter((i) => !(i.productId === productId && i.variant === variant)),
        })),
      setQuantity: (productId, quantity, variant) =>
        set((state) => ({
          items: state.items
            .map((i) =>
              i.productId === productId && i.variant === variant ? { ...i, quantity } : i,
            )
            .filter((i) => i.quantity > 0),
        })),
      clear: () => set({ items: [] }),
      totalQuantity: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
      itemUnitPrice: (item) => (item.quantity >= item.wholesaleMinQty ? item.priceWholesale : item.priceRetail),
      subtotal: () =>
        get().items.reduce((sum, i) => {
          const unit = i.quantity >= i.wholesaleMinQty ? i.priceWholesale : i.priceRetail
          return sum + unit * i.quantity
        }, 0),
    }),
    { name: 'yare-cart' },
  ),
)
