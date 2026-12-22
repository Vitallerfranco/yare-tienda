import { SEO } from '@/components/SEO'
import { ProductImage } from '@/components/ui/ProductImage'
import { useSiteConfigStore } from '@/store/siteConfigStore'
import { ButtonLink } from '@/components/ui/Button'

export default function Nosotros() {
  const config = useSiteConfigStore((s) => s.config)

  return (
    <div className="container-yare py-14 sm:py-20">
      <SEO
        title="Sobre Yaré"
        description="Conocé la historia de Yaré, emprendimiento argentino de mates y accesorios con diseño y calidad."
        path="/nosotros"
      />
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="font-serif text-4xl sm:text-5xl">{config.aboutTitle}</h1>
        <p className="mt-6 text-balance leading-relaxed text-olive-900/80">{config.aboutText}</p>
      </div>

      <div className="mx-auto mt-10 max-w-3xl overflow-hidden rounded-2xl aspect-[16/9]">
        <ProductImage src={config.aboutImage} alt="El equipo de Yaré" className="h-full w-full object-cover" />
      </div>

      <div className="mx-auto mt-14 grid max-w-3xl gap-8 sm:grid-cols-3">
        {[
          { title: 'Calidad', text: 'Seleccionamos materiales nobles y artesanos de confianza en cada pieza.' },
          { title: 'Diseño', text: 'Cada producto combina lo tradicional del mate con una estética propia.' },
          { title: 'Buenos momentos', text: 'Creemos en el mate como excusa para compartir y desconectar.' },
        ].map((v) => (
          <div key={v.title} className="text-center">
            <h3 className="font-serif text-xl text-bronze">{v.title}</h3>
            <p className="mt-2 text-sm text-olive-900/70">{v.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-14 text-center">
        <ButtonLink to="/productos" size="lg">Ver catálogo</ButtonLink>
      </div>
    </div>
  )
}
