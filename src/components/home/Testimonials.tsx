import { Star } from 'lucide-react'
import { useAsyncData } from '@/hooks/useAsyncData'
import { getTestimonials } from '@/lib/firebase/content'

export function Testimonials() {
  const { data: testimonials } = useAsyncData(getTestimonials, [])

  if (!testimonials || testimonials.length === 0) return null

  return (
    <section className="paper-texture bg-olive-900 py-16 text-cream sm:py-24">
      <div className="container-yare">
        <h2 className="text-center font-serif text-3xl sm:text-4xl">Lo que dicen de Yaré</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          {testimonials.map((t) => (
            <blockquote key={t.id} className="rounded-xl bg-cream/5 p-6">
              <div className="flex gap-0.5 text-bronze">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="mt-3 text-balance font-serif text-lg italic text-cream/90">“{t.text}”</p>
              <footer className="mt-3 text-sm text-cream/60">{t.name}</footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  )
}
