import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ProductImage } from '@/components/ui/ProductImage'
import { useAsyncData } from '@/hooks/useAsyncData'
import { getCategories } from '@/lib/firebase/categories'

export function CategoryGrid() {
  const { data: categories } = useAsyncData(getCategories, [])

  return (
    <section className="container-yare py-16 sm:py-24">
      <h2 className="text-center font-serif text-3xl sm:text-4xl">Explorá por categoría</h2>
      <div className="mt-10 flex flex-wrap justify-center gap-6">
        {(categories ?? []).map((category, i) => (
          <motion.div
            key={category.id}
            className="w-32 sm:w-44"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
          >
            <Link
              to={`/productos?categoria=${category.slug}`}
              className="group block overflow-hidden rounded-xl bg-white/40 shadow-softer transition-shadow hover:shadow-soft"
            >
              <div className="aspect-square overflow-hidden">
                <ProductImage
                  src={category.image}
                  alt={category.name}
                  width={200}
                  height={200}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <p className="p-3 text-center font-serif text-lg">{category.name}</p>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
