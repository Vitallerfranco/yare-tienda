import { useState, type FormEvent } from 'react'
import { Mail, MessageCircle } from 'lucide-react'
import { SEO } from '@/components/SEO'
import { Button } from '@/components/ui/Button'
import { InstagramIcon } from '@/components/ui/SocialIcons'
import { contactSchema } from '@/lib/validation'
import { useSiteConfigStore } from '@/store/siteConfigStore'
import { buildWhatsAppUrl } from '@/utils/whatsapp'

export default function Contacto() {
  const config = useSiteConfigStore((s) => s.config)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [sent, setSent] = useState(false)

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErrors({})
    const formData = new FormData(e.currentTarget)
    const values = {
      name: String(formData.get('name') ?? ''),
      email: String(formData.get('email') ?? ''),
      message: String(formData.get('message') ?? ''),
      honeypot: String(formData.get('website') ?? ''),
    }

    const result = contactSchema.safeParse(values)
    if (!result.success) {
      const fieldErrors: Record<string, string> = {}
      for (const issue of result.error.issues) fieldErrors[String(issue.path[0])] = issue.message
      setErrors(fieldErrors)
      return
    }

    const message = `¡Hola Yaré! Soy ${result.data.name} (${result.data.email}).\n\n${result.data.message}`
    window.open(buildWhatsAppUrl(config.whatsappNumber, message), '_blank', 'noopener,noreferrer')
    setSent(true)
  }

  return (
    <div className="container-yare py-14 sm:py-20">
      <SEO title="Contacto" description="Escribinos por WhatsApp, Instagram o email. Te respondemos a la brevedad." path="/contacto" />
      <div className="grid gap-10 sm:grid-cols-2">
        <div>
          <h1 className="font-serif text-4xl">Contacto</h1>
          <p className="mt-4 leading-relaxed text-olive-900/80">
            ¿Tenés dudas sobre un producto, tu pedido o querés proponernos algo? Escribinos, te
            respondemos a la brevedad.
          </p>
          <div className="mt-6 space-y-3 text-sm">
            <a href={`https://wa.me/${config.whatsappNumber.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-bronze">
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </a>
            <a href={config.instagramUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-bronze">
              <InstagramIcon className="h-4 w-4" /> @tomayare
            </a>
            <a href={`mailto:${config.contactEmail}`} className="flex items-center gap-2 hover:text-bronze">
              <Mail className="h-4 w-4" /> {config.contactEmail}
            </a>
          </div>
        </div>

        <div>
          {sent ? (
            <p className="rounded-lg bg-beige/40 p-4 text-sm text-olive-900">
              ¡Gracias! Te abrimos WhatsApp para que nos envíes tu consulta.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="absolute left-[-9999px]" aria-hidden="true">
                <label htmlFor="website-c">No completar</label>
                <input id="website-c" name="website" type="text" tabIndex={-1} autoComplete="off" />
              </div>
              <div>
                <label htmlFor="name" className="mb-1 block text-sm font-medium">Nombre</label>
                <input id="name" name="name" className="w-full rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2.5 outline-none focus:border-bronze" />
                {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
              </div>
              <div>
                <label htmlFor="email" className="mb-1 block text-sm font-medium">Email</label>
                <input id="email" name="email" type="email" className="w-full rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2.5 outline-none focus:border-bronze" />
                {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
              </div>
              <div>
                <label htmlFor="message" className="mb-1 block text-sm font-medium">Mensaje</label>
                <textarea id="message" name="message" rows={5} className="w-full rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2.5 outline-none focus:border-bronze" />
                {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message}</p>}
              </div>
              <Button type="submit" size="lg" className="w-full">Enviar mensaje</Button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
