import { SEO, organizationJsonLd } from '@/components/SEO'
import { Hero } from '@/components/home/Hero'
import { BenefitsBar } from '@/components/home/BenefitsBar'
import { CategoryGrid } from '@/components/home/CategoryGrid'
import { BestSellers } from '@/components/home/BestSellers'
import { ComboNavidadBanner } from '@/components/home/ComboNavidadBanner'
import { AboutSection } from '@/components/home/AboutSection'
import { Testimonials } from '@/components/home/Testimonials'
import { InstagramFeed } from '@/components/home/InstagramFeed'

export default function Home() {
  return (
    <>
      <SEO
        title="Mates artesanales en Argentina"
        description="Mates, materas y combos de regalo con diseño y calidad. Envíos a todo el país y venta por mayor y menor. Coordiná tu pedido por WhatsApp."
        path="/"
        jsonLd={organizationJsonLd()}
      />
      <Hero />
      <BenefitsBar />
      <BestSellers />
      <CategoryGrid />
      <ComboNavidadBanner />
      <Testimonials />
      <AboutSection />
      <InstagramFeed />
    </>
  )
}
