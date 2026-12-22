import { ProductImage } from '@/components/ui/ProductImage'
import { InstagramIcon } from '@/components/ui/SocialIcons'
import { useSiteConfigStore } from '@/store/siteConfigStore'

const PLACEHOLDER_POSTS = Array.from({ length: 6 }, (_, i) => `/images/instagram/${i + 1}.jpg`)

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
        {PLACEHOLDER_POSTS.map((src, i) => (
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
