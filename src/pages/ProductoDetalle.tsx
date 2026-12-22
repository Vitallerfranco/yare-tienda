import { useState } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import { Minus, Plus, MessageCircle } from 'lucide-react'
import { SEO, productJsonLd, breadcrumbJsonLd } from '@/components/SEO'
import { ProductGallery } from '@/components/product/ProductGallery'
import { RelatedProducts } from '@/components/product/RelatedProducts'
import { Badge } from '@/components/ui/Badge'
import { Button, ButtonAnchor } from '@/components/ui/Button'
import { useAsyncData } from '@/hooks/useAsyncData'
import { getProductBySlug } from '@/lib/firebase/products'
import { useCartStore } from '@/store/cartStore'
import { useSiteConfigStore } from '@/store/siteConfigStore'
import { formatPrice } from '@/utils/format'
import { buildProductInquiryMessage, buildWhatsAppUrl } from '@/utils/whatsapp'

export default function ProductoDetalle() {
  const { slug } = useParams<{ slug: string }>()
  const { data: product, loading } = useAsyncData(() => getProductBySlug(slug ?? ''), [slug])
  const addItem = useCartStore((s) => s.addItem)
  const config = useSiteConfigStore((s) => s.config)
  const [quantity, setQuantity] = useState(1)
  const [variant, setVariant] = useState<string | undefined>(undefined)

  if (loading) {
    return <div className="py-32 text-center text-olive-900/50">Cargando producto...</div>
  }

  if (!product) {
    return <Navigate to="/productos" replace />
  }

  const outOfStock = product.stock <= 0
  const onSale = typeof product.salePrice === 'number' && product.salePrice < product.priceRetail
  const isWholesale = quantity >= product.wholesaleMinQty
  const unitPrice = isWholesale ? product.priceWholesale : (onSale ? product.salePrice! : product.priceRetail)
  const productUrl = `https://tomayare.com/productos/${product.slug}`
  const waUrl = buildWhatsAppUrl(config.whatsappNumber, buildProductInquiryMessage(product.name, productUrl))

  return (
    <div className="container-yare py-10 sm:py-14">
      <SEO
        title={product.name}
        description={product.description}
        path={`/productos/${product.slug}`}
        image={product.images[0]}
        jsonLd={[
          productJsonLd(product),
          breadcrumbJsonLd([
            { name: 'Inicio', path: '/' },
            { name: 'Catálogo', path: '/productos' },
            { name: product.name, path: `/productos/${product.slug}` },
          ]),
        ]}
      />

      <nav className="mb-6 flex gap-2 text-xs text-olive-900/50" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-bronze">Inicio</Link>/
        <Link to="/productos" className="hover:text-bronze">Catálogo</Link>/
        <span className="text-olive-900/80">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <ProductGallery images={product.images} name={product.name} />

        <div>
          {outOfStock && (
            <div className="mb-3">
              <Badge tone="danger">Sin stock</Badge>
            </div>
          )}
          {!outOfStock && onSale && (
            <div className="mb-3">
              <Badge tone="danger">Oferta</Badge>
            </div>
          )}
          <h1 className="font-serif text-2xl text-olive-900/80 sm:text-3xl">{product.name}</h1>

          <div className="mt-3">
            {!isWholesale && onSale && (
              <div className="flex items-center gap-2">
                <span className="text-base text-olive-900/40 line-through">{formatPrice(product.priceRetail)}</span>
                <Badge tone="danger">
                  {Math.round((1 - product.salePrice! / product.priceRetail) * 100)}% OFF
                </Badge>
              </div>
            )}
            <div className="flex items-baseline gap-3">
              <span className="font-serif text-4xl font-semibold text-olive-950 sm:text-5xl">{formatPrice(unitPrice)}</span>
              {isWholesale && <Badge tone="bronze">Precio mayorista</Badge>}
            </div>
          </div>
          <p className="mt-1 text-xs text-olive-900/50">
            Precio mayorista {formatPrice(product.priceWholesale)} a partir de {product.wholesaleMinQty} unidades
          </p>

          <p className="mt-6 leading-relaxed text-olive-900/80">{product.description}</p>

          <dl className="mt-6 space-y-2 text-sm">
            {product.materials && (
              <div className="flex gap-2">
                <dt className="font-medium text-olive-900/70">Materiales:</dt>
                <dd className="text-olive-900/80">{product.materials}</dd>
              </div>
            )}
            {product.measurements && (
              <div className="flex gap-2">
                <dt className="font-medium text-olive-900/70">Medidas:</dt>
                <dd className="text-olive-900/80">{product.measurements}</dd>
              </div>
            )}
          </dl>

          {product.variants.length > 0 && (
            <div className="mt-6">
              <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-olive-900/70">Variante</h3>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setVariant(v.name)}
                    disabled={v.stock <= 0}
                    className={`rounded-lg border px-3 py-1.5 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                      variant === v.name ? 'border-bronze bg-bronze/10 text-bronze' : 'border-olive-900/20 hover:border-bronze'
                    }`}
                  >
                    {v.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 flex items-center gap-4">
            <div className="flex items-center rounded-lg border border-olive-900/20">
              <button
                className="p-2.5"
                aria-label="Restar cantidad"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center">{quantity}</span>
              <button className="p-2.5" aria-label="Sumar cantidad" onClick={() => setQuantity((q) => q + 1)}>
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <span className="text-sm text-olive-900/60">
              {outOfStock ? 'Sin stock' : `${product.stock} disponibles`}
            </span>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button
              size="lg"
              className="flex-1"
              disabled={outOfStock}
              onClick={() => addItem(product, quantity, variant)}
            >
              Agregar al carrito
            </Button>
            <ButtonAnchor href={waUrl} target="_blank" rel="noreferrer" variant="outline" size="lg" className="flex-1">
              <MessageCircle className="h-4 w-4" /> Consultar por WhatsApp
            </ButtonAnchor>
          </div>

          {product.careInstructions && (
            <details className="mt-8 rounded-lg bg-beige/30 p-4 text-sm">
              <summary className="cursor-pointer font-medium text-olive-900">Cuidados del mate</summary>
              <p className="mt-2 leading-relaxed text-olive-900/80">{product.careInstructions}</p>
            </details>
          )}
        </div>
      </div>

      <RelatedProducts categoryId={product.categoryId} excludeId={product.id} />
    </div>
  )
}
