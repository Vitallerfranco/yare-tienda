import { ProductImage } from '@/components/ui/ProductImage'
import { InstagramIcon } from '@/components/ui/SocialIcons'
import { useSiteConfigStore } from '@/store/siteConfigStore'

// Mientras no haya una integración real con Instagram, mostramos fotos reales
// del catálogo a modo de vidriera (en vez de placeholders rotos).
const FEED_POSTS = [
  '/images/products/mate-imperial-alpaca-1.jpg',
  '/images/products/mate-ceramica-pintada-1.jpg',
  '/images/products/mate-calabaza-lacado-negro-1.jpg',
  '/images/products/matera-cuero-crudo-2.jpg',
  '/images/products/estuche-cuero-sol-2.jpg',
  '/images/products/mate-calabaza-cobre-1.jpg',
]

export function InstagramFeed() {
  const config = useSiteConfigStore((s) => s.config)

  return (
    <section className="container-yare py-16 sm:py-24">
      <div className="flex flex-col items-center gap-2 text-center">
        <InstagramIcon className="h-6 w-6 text-bronze" />
        <h2 className="font-serif text-3xl sm:text-4xl">@tomayare</h2>
        <a href={config.instagramUrl} target="_blank" rel="noreferrer" className="text-sm text-olive-900/60 hover:text-bronze">
          Seguinos en Instagram
        </a>
      </div>
      <div className="mt-8 grid grid-cols-3 gap-2 sm:gap-4">
        {FEED_POSTS.map((src, i) => (
          <a
            key={src}
            href={config.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="block aspect-square overflow-hidden rounded-lg"
          >
            <ProductImage src={src} alt={`Publicación ${i + 1} de Yaré en Instagram`} className="h-full w-full object-cover transition-transform duration-500 hover:scale-105" />
          </a>
        ))}
      </div>
    </section>
  )
}
