import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Coffee, ShoppingBag, Gift, Package, type LucideIcon } from 'lucide-react'
import { ProductImage } from '@/components/ui/ProductImage'
import { useAsyncData } from '@/hooks/useAsyncData'
import { getCategories } from '@/lib/firebase/categories'

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  mates: Coffee,
  materas: ShoppingBag,
  combos: Gift,
}

export function CategoryGrid() {
  const { data: categories } = useAsyncData(getCategories, [])

  return (
    <section className="container-yare py-16 sm:py-24">
      <h2 className="text-center font-serif text-3xl sm:text-4xl">Explorá por categoría</h2>
      <div className="mt-10 flex flex-wrap justify-center gap-5 sm:gap-6">
        {(categories ?? []).map((category, i) => {
          const Icon = CATEGORY_ICONS[category.slug] ?? Package
          return (
            <motion.div
              key={category.id}
              className="w-36 sm:w-52"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
            >
              <Link
                to={`/productos?categoria=${category.slug}`}
                className="group relative block aspect-[4/5] overflow-hidden rounded-2xl shadow-softer transition-shadow hover:shadow-soft"
              >
                <ProductImage
                  src={category.image}
                  alt={category.name}
                  width={300}
                  height={375}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-olive-950/85 via-olive-950/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 p-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream/15 backdrop-blur-sm">
                    <Icon className="h-4 w-4 text-cream" strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <p className="font-serif text-lg text-cream">{category.name}</p>
                </div>
              </Link>
            </motion.div>
          )
        })}
      </div>
    </section>
  )
}
