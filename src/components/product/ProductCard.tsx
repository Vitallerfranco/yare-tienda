import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import type { Product } from '@/types'
import { ProductImage } from '@/components/ui/ProductImage'
import { Badge } from '@/components/ui/Badge'
import { formatPrice } from '@/utils/format'
import { useCartStore } from '@/store/cartStore'

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem)
  const outOfStock = product.stock <= 0
  const onSale = typeof product.salePrice === 'number' && product.salePrice < product.priceRetail
  const discountPercent = onSale ? Math.round((1 - product.salePrice! / product.priceRetail) * 100) : 0

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl bg-white/40 shadow-softer transition-shadow hover:shadow-soft">
      <Link to={`/productos/${product.slug}`} className="relative block aspect-square overflow-hidden rounded-t-xl">
        <ProductImage
          src={product.images[0]}
          alt={product.name}
          width={400}
          height={400}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {outOfStock && (
          <span className="absolute left-3 top-3">
            <Badge tone="danger">Sin stock</Badge>
          </span>
        )}
        {!outOfStock && onSale && (
          <span className="absolute left-3 top-3">
            <Badge tone="danger">Oferta</Badge>
          </span>
        )}
        {!outOfStock && !onSale && product.featured && (
          <span className="absolute left-3 top-3">
            <Badge tone="bronze">Más vendido</Badge>
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <Link to={`/productos/${product.slug}`}>
          <h3 className="text-sm leading-snug text-olive-900/70 line-clamp-2">{product.name}</h3>
        </Link>
        <div className="mt-auto pt-2">
          {onSale && (
            <div className="flex items-center gap-2">
              <p className="text-sm text-olive-900/40 line-through">{formatPrice(product.priceRetail)}</p>
              <Badge tone="danger">{discountPercent}% OFF</Badge>
            </div>
          )}
          <p className="font-serif text-2xl font-semibold leading-tight text-olive-950">
            {formatPrice(onSale ? product.salePrice! : product.priceRetail)}
          </p>
        </div>
      </div>

      <button
        onClick={() => !outOfStock && addItem(product, 1)}
        disabled={outOfStock}
        aria-label={`Agregar ${product.name} al carrito`}
        className="absolute bottom-[4.5rem] right-3 flex h-10 w-10 items-center justify-center rounded-full bg-olive-900 text-cream opacity-0 shadow-soft transition-all duration-200 group-hover:opacity-100 disabled:opacity-0 sm:bottom-[4.25rem]"
      >
        <Plus className="h-5 w-5" />
      </button>
    </div>
  )
}
