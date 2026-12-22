import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { SEO } from '@/components/SEO'
import { useAsyncData } from '@/hooks/useAsyncData'
import { getFaqs } from '@/lib/firebase/content'

function faqJsonLd(faqs: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  }
}

export default function PreguntasFrecuentes() {
  const { data: faqs } = useAsyncData(getFaqs, [])
  const [openId, setOpenId] = useState<string | null>(null)

  return (
    <div className="container-yare py-14 sm:py-20">
      <SEO
        title="Preguntas frecuentes"
        description="Resolvé tus dudas sobre pedidos, pagos, envíos y mayoristas en Yaré."
        path="/preguntas-frecuentes"
        jsonLd={faqs && faqs.length > 0 ? faqJsonLd(faqs) : undefined}
      />
      <h1 className="font-serif text-4xl">Preguntas frecuentes</h1>

      <div className="mx-auto mt-10 max-w-2xl divide-y divide-olive-900/10">
        {(faqs ?? []).map((faq) => {
          const isOpen = openId === faq.id
          return (
            <div key={faq.id} className="py-4">
              <button
                className="flex w-full items-center justify-between text-left font-medium"
                onClick={() => setOpenId(isOpen ? null : faq.id)}
                aria-expanded={isOpen}
              >
                {faq.question}
                <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </button>
              {isOpen && <p className="mt-2 text-sm leading-relaxed text-olive-900/75">{faq.answer}</p>}
            </div>
          )
        })}
      </div>
    </div>
  )
}
