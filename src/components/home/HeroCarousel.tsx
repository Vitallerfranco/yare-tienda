import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { ButtonLink } from '@/components/ui/Button'

interface Slide {
  id: string
  image: string
  to: string
  alt: string
  eyebrow?: string
  title?: string
  subtitle?: string
  cta: string
  imageOnly?: boolean
}

const slides: Slide[] = [
  {
    id: 'navidad',
    image: '/images/promo/navidad-45-off.png',
    to: '/productos',
    alt: 'Descuentos de Navidad Yaré: hasta 45% OFF en tu compra web',
    cta: 'Ver ofertas',
    imageOnly: true,
  },
  {
    id: 'premium',
    image: '/images/products/mate-imperial-rojo-1.jpg',
    to: '/productos?categoria=mates',
    alt: 'Mate Imperial Rojo con virola repujada',
    eyebrow: 'Edición premium',
    title: 'Mates que duran toda la vida',
    subtitle: 'Calabaza natural y alpaca repujada a mano.',
    cta: 'Ver mates',
  },
  {
    id: 'materas',
    image: '/images/products/matera-cuero-crudo-1.jpg',
    to: '/productos?categoria=materas',
    alt: 'Matera de cuero con manija',
    eyebrow: 'Para el día a día',
    title: 'Llevá tu mate a todos lados',
    subtitle: 'Materas de cuero genuino, hechas para durar.',
    cta: 'Ver materas',
  },
]

const AUTO_ADVANCE_MS = 6000

export function HeroCarousel() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (paused) return
    timeoutRef.current = setTimeout(() => {
      setIndex((i) => (i + 1) % slides.length)
    }, AUTO_ADVANCE_MS)
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [index, paused])

  const slide = slides[index]

  function goTo(i: number) {
    setIndex((i + slides.length) % slides.length)
  }

  return (
    <div
      className="group relative aspect-[16/10] w-full overflow-hidden sm:aspect-[16/7]"
      role="region"
      aria-label="Promociones destacadas"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <AnimatePresence mode="sync">
        <motion.div
          key={slide.id}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7, ease: 'easeInOut' }}
        >
          <Link to={slide.to} aria-label={slide.cta} className="block h-full w-full">
            <motion.img
              src={slide.image}
              alt={slide.alt}
              className="h-full w-full object-cover"
              initial={{ scale: 1 }}
              animate={{ scale: 1.08 }}
              transition={{ duration: AUTO_ADVANCE_MS / 1000 + 0.7, ease: 'linear' }}
            />
            {!slide.imageOnly && (
              <>
                <div className="absolute inset-0 bg-gradient-to-t from-olive-950/90 via-olive-950/20 to-transparent sm:bg-gradient-to-r sm:from-olive-950/85 sm:via-olive-950/30 sm:to-transparent" />
                <div className="absolute inset-0 flex flex-col justify-end gap-2 p-6 sm:justify-center sm:gap-3 sm:p-12 sm:pr-24">
                  {slide.eyebrow && (
                    <span className="text-xs font-semibold uppercase tracking-wide text-bronze-light sm:text-sm">
                      {slide.eyebrow}
                    </span>
                  )}
                  {slide.title && (
                    <h2 className="max-w-md text-balance font-serif text-2xl text-cream sm:text-4xl">
                      {slide.title}
                    </h2>
                  )}
                  {slide.subtitle && (
                    <p className="max-w-sm text-balance text-sm text-cream/80 sm:text-base">{slide.subtitle}</p>
                  )}
                  <span className="mt-1 inline-block w-fit rounded-full bg-bronze px-5 py-2 text-sm font-medium text-olive-950">
                    {slide.cta}
                  </span>
                </div>
              </>
            )}
          </Link>
        </motion.div>
      </AnimatePresence>

      {slide.imageOnly && (
        <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center sm:bottom-6 sm:justify-end sm:pr-10">
          <ButtonLink to={slide.to} variant="secondary" size="md" className="pointer-events-auto">
            {slide.cta}
          </ButtonLink>
        </div>
      )}

      <button
        type="button"
        aria-label="Promoción anterior"
        onClick={() => goTo(index - 1)}
        className="absolute left-2 top-1/2 hidden -translate-y-1/2 rounded-full bg-cream/90 p-2 text-olive-950 opacity-0 shadow-softer transition-opacity group-hover:opacity-100 sm:flex sm:items-center sm:justify-center"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        aria-label="Siguiente promoción"
        onClick={() => goTo(index + 1)}
        className="absolute right-2 top-1/2 hidden -translate-y-1/2 rounded-full bg-cream/90 p-2 text-olive-950 opacity-0 shadow-softer transition-opacity group-hover:opacity-100 sm:flex sm:items-center sm:justify-center"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2 sm:bottom-4">
        {slides.map((s, i) => (
          <button
            key={s.id}
            type="button"
            aria-label={`Ir a la promoción ${i + 1}`}
            aria-current={i === index}
            onClick={() => goTo(i)}
            className={`h-2 rounded-full transition-all ${
              i === index ? 'w-6 bg-cream' : 'w-2 bg-cream/50 hover:bg-cream/80'
            }`}
          />
        ))}
      </div>
    </div>
  )
}
