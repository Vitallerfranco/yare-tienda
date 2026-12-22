import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'
import { ProductImage } from '@/components/ui/ProductImage'
import { useAsyncData } from '@/hooks/useAsyncData'
import { getProductBySlug } from '@/lib/firebase/products'
import { formatPrice } from '@/utils/format'
import logo from '@/assets/yare-logo-navidad.png'

export function ComboNavidadBanner() {
  const { data: product } = useAsyncData(() => getProductBySlug('set-premium-alpaca'), [])

  if (!product) return null

  const [title, itemsPart] = product.name.split(':')
  const includedItems = itemsPart ? itemsPart.split('+').map((s) => s.trim()) : []

  return (
    <section className="relative overflow-hidden bg-olive-950 py-16 sm:py-20">
      <div className="container-yare grid items-center gap-10 sm:grid-cols-2">
        <motion.div
          className="relative order-2 mx-auto h-72 w-72 sm:order-1 sm:h-80 sm:w-80"
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          {product.images[1] && (
            <ProductImage
              src={product.images[1]}
              alt={product.name}
              className="absolute bottom-0 right-0 h-48 w-48 rounded-2xl object-cover shadow-soft sm:h-52 sm:w-52"
              width={208}
              height={208}
            />
          )}
          <ProductImage
            src={product.images[0]}
            alt={product.name}
            className="absolute left-0 top-0 h-52 w-52 rounded-2xl border-4 border-olive-950 object-cover shadow-soft sm:h-56 sm:w-56"
            width={224}
            height={224}
          />
        </motion.div>
        <motion.div
          className="order-1 text-center sm:order-2 sm:text-left"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <img src={logo} alt="Yaré" className="mx-auto h-16 w-16 object-contain sm:mx-0" />
          <span className="mt-4 inline-block rounded-full bg-[#7A1E1E] px-4 py-1 text-xs font-semibold uppercase tracking-wide text-cream">
            Combo Yaré
          </span>
          <h2 className="mt-3 text-balance font-serif text-3xl text-cream sm:text-4xl">
            Esta Navidad, regalá calidad
          </h2>
          <p className="mt-3 font-medium text-cream/90">{title.trim()}</p>
          {includedItems.length > 0 && (
            <ul className="mt-2 space-y-1.5 text-sm text-cream/70">
              {includedItems.map((item) => (
                <li key={item} className="flex items-center justify-center gap-2 sm:justify-start">
                  <Check className="h-3.5 w-3.5 shrink-0 text-bronze-light" strokeWidth={2} /> {item}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 font-sans text-2xl font-bold text-bronze-light">{formatPrice(product.priceRetail)}</p>
          <div className="mt-6">
            <ButtonLink to={`/productos/${product.slug}`} variant="secondary" size="lg">
              Ver combo
            </ButtonLink>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
