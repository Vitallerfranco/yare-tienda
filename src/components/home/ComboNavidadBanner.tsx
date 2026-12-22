import { motion } from 'framer-motion'
import { ButtonLink } from '@/components/ui/Button'
import { ProductImage } from '@/components/ui/ProductImage'
import { useAsyncData } from '@/hooks/useAsyncData'
import { getProductBySlug } from '@/lib/firebase/products'
import { formatPrice } from '@/utils/format'
import logo from '@/assets/yare-logo-navidad.png'

export function ComboNavidadBanner() {
  const { data: product } = useAsyncData(() => getProductBySlug('set-premium-alpaca'), [])

  if (!product) return null

  return (
    <section className="relative overflow-hidden bg-olive-950 py-16 sm:py-20">
      <div className="container-yare grid items-center gap-10 sm:grid-cols-2">
        <motion.div
          className="order-2 flex justify-center sm:order-1"
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <ProductImage
            src={product.images[0]}
            alt={product.name}
            className="h-72 w-72 rounded-2xl shadow-soft sm:h-80 sm:w-80"
            width={320}
            height={320}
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
          <p className="mt-3 text-cream/80">{product.name}</p>
          <p className="mt-1 font-serif text-2xl text-bronze-light">{formatPrice(product.priceRetail)}</p>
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
