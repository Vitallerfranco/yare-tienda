import { ProductCard } from './ProductCard'
import { useAsyncData } from '@/hooks/useAsyncData'
import { getProductsByCategory } from '@/lib/firebase/products'

interface RelatedProductsProps {
  categoryId: string
  excludeId: string
}

export function RelatedProducts({ categoryId, excludeId }: RelatedProductsProps) {
  const { data } = useAsyncData(() => getProductsByCategory(categoryId), [categoryId])
  const related = (data ?? []).filter((p) => p.id !== excludeId).slice(0, 4)

  if (related.length === 0) return null

  return (
    <section className="container-yare py-14">
      <h2 className="font-serif text-2xl sm:text-3xl">También te puede interesar</h2>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {related.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  )
}
