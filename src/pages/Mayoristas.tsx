import { useState, type FormEvent } from 'react'
import { SEO } from '@/components/SEO'
import { Button } from '@/components/ui/Button'
import { wholesaleContactSchema } from '@/lib/validation'
import { useSiteConfigStore } from '@/store/siteConfigStore'
import { buildWhatsAppUrl } from '@/utils/whatsapp'

export default function Mayoristas() {
  const config = useSiteConfigStore((s) => s.config)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [sent, setSent] = useState(false)

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErrors({})

    const formData = new FormData(e.currentTarget)
    const values = {
      businessName: String(formData.get('businessName') ?? ''),
      contactName: String(formData.get('contactName') ?? ''),
      phone: String(formData.get('phone') ?? ''),
      email: String(formData.get('email') ?? ''),
      message: String(formData.get('message') ?? ''),
      honeypot: String(formData.get('website') ?? ''),
    }

    const result = wholesaleContactSchema.safeParse(values)
    if (!result.success) {
      const fieldErrors: Record<string, string> = {}
      for (const issue of result.error.issues) fieldErrors[String(issue.path[0])] = issue.message
      setErrors(fieldErrors)
      return
    }

    const message = [
      '¡Hola Yaré! Quiero consultar por precios mayoristas.',
      '',
      `Negocio: ${result.data.businessName}`,
      `Contacto: ${result.data.contactName}`,
      `Teléfono: ${result.data.phone}`,
      `Email: ${result.data.email}`,
      `Mensaje: ${result.data.message}`,
    ].join('\n')

    window.open(buildWhatsAppUrl(config.whatsappNumber, message), '_blank', 'noopener,noreferrer')
    setSent(true)
  }

  return (
    <div className="container-yare py-14 sm:py-20">
      <SEO
        title="Mayoristas"
        description="Vendemos por mayor con precios especiales a partir de ciertas cantidades. Contactanos para conocer la lista."
        path="/mayoristas"
      />
      <div className="mx-auto max-w-xl">
        <h1 className="font-serif text-4xl">Mayoristas</h1>
        <p className="mt-4 leading-relaxed text-olive-900/80">
          Tenemos precios especiales por mayor a partir de ciertas cantidades, ideales para kioscos,
          regalerías y revendedores. Dejanos tus datos y te contactamos por WhatsApp con la lista
          actualizada.
        </p>

        {sent ? (
          <p className="mt-8 rounded-lg bg-beige/40 p-4 text-sm text-olive-900">
            ¡Listo! Te abrimos WhatsApp para que nos envíes la consulta.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
            <div className="absolute left-[-9999px]" aria-hidden="true">
              <label htmlFor="website-m">No completar</label>
              <input id="website-m" name="website" type="text" tabIndex={-1} autoComplete="off" />
            </div>

            <div>
              <label htmlFor="businessName" className="mb-1 block text-sm font-medium">Nombre del negocio</label>
              <input id="businessName" name="businessName" className="w-full rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2.5 outline-none focus:border-bronze" />
              {errors.businessName && <p className="mt-1 text-xs text-red-600">{errors.businessName}</p>}
            </div>
            <div>
              <label htmlFor="contactName" className="mb-1 block text-sm font-medium">Tu nombre</label>
              <input id="contactName" name="contactName" className="w-full rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2.5 outline-none focus:border-bronze" />
              {errors.contactName && <p className="mt-1 text-xs text-red-600">{errors.contactName}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="phone" className="mb-1 block text-sm font-medium">Teléfono</label>
                <input id="phone" name="phone" className="w-full rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2.5 outline-none focus:border-bronze" />
                {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
              </div>
              <div>
                <label htmlFor="email" className="mb-1 block text-sm font-medium">Email</label>
                <input id="email" name="email" type="email" className="w-full rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2.5 outline-none focus:border-bronze" />
                {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
              </div>
            </div>
            <div>
              <label htmlFor="message" className="mb-1 block text-sm font-medium">Contanos sobre tu negocio</label>
              <textarea id="message" name="message" rows={4} className="w-full rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2.5 outline-none focus:border-bronze" />
              {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message}</p>}
            </div>
            <Button type="submit" size="lg" className="w-full">Enviar consulta</Button>
          </form>
        )}
      </div>
    </div>
  )
}
