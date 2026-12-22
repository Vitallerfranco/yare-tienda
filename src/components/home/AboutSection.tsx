import { motion } from 'framer-motion'
import { useSiteConfigStore } from '@/store/siteConfigStore'
import { ProductImage } from '@/components/ui/ProductImage'
import { ButtonLink } from '@/components/ui/Button'

export function AboutSection() {
  const config = useSiteConfigStore((s) => s.config)

  return (
    <section className="container-yare py-16 sm:py-24">
      <div className="grid items-center gap-10 sm:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="overflow-hidden rounded-2xl aspect-[4/3]"
        >
          <ProductImage src={config.aboutImage} alt="Sobre Yaré" className="h-full w-full object-cover" />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: 16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <h2 className="font-serif text-3xl sm:text-4xl">{config.aboutTitle}</h2>
          <p className="mt-4 text-olive-900/80 leading-relaxed">{config.aboutText}</p>
          <ButtonLink to="/nosotros" variant="outline" className="mt-6">
            Conocer más
          </ButtonLink>
        </motion.div>
      </div>
    </section>
  )
}
