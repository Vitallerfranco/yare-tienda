import { ProductCard } from '@/components/product/ProductCard'
import { useAsyncData } from '@/hooks/useAsyncData'
import { getProducts } from '@/lib/firebase/products'

export function BestSellers() {
  const { data: products, loading } = useAsyncData(getProducts, [])
  const featured = (products ?? []).filter((p) => p.featured).slice(0, 8)

  if (!loading && featured.length === 0) return null

  return (
    <section className="bg-beige/30 py-16 sm:py-24">
      <div className="container-yare">
        <h2 className="text-center font-serif text-3xl sm:text-4xl">Más vendidos</h2>
        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  )
}
