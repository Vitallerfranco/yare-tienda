import { SEO } from '@/components/SEO'
import { ButtonLink } from '@/components/ui/Button'

export default function NotFound() {
  return (
    <div className="container-yare flex flex-col items-center gap-4 py-28 text-center">
      <SEO title="Página no encontrada" description="La página que buscás no existe." noIndex />
      <h1 className="font-serif text-6xl text-bronze">404</h1>
      <p className="text-olive-900/70">No encontramos la página que estás buscando.</p>
      <ButtonLink to="/">Volver al inicio</ButtonLink>
    </div>
  )
}
