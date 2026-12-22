import { Truck, Store, MapPin } from 'lucide-react'
import { SEO } from '@/components/SEO'
import { useSiteConfigStore } from '@/store/siteConfigStore'

export default function EnviosYEntregas() {
  const config = useSiteConfigStore((s) => s.config)

  return (
    <div className="container-yare py-14 sm:py-20">
      <SEO
        title="Envíos y entregas"
        description="Conocé cómo son los envíos y entregas de Yaré a todo el país."
        path="/envios-y-entregas"
      />
      <h1 className="font-serif text-4xl">Envíos y entregas</h1>
      <p className="mt-4 max-w-2xl leading-relaxed text-olive-900/80">{config.shippingText}</p>

      <div className="mt-10 grid gap-6 sm:grid-cols-3">
        {[
          { icon: Truck, title: 'Envío a domicilio', text: 'A todo el país por correo o cadetería según la zona.' },
          { icon: MapPin, title: 'Retiro a coordinar', text: 'Coordinamos el punto de encuentro por WhatsApp.' },
          { icon: Store, title: 'Sucursal de correo', text: 'Retirás en la sucursal más cercana a tu domicilio.' },
        ].map((item) => (
          <div key={item.title} className="rounded-xl bg-beige/30 p-6">
            <item.icon className="h-6 w-6 text-bronze" />
            <h3 className="mt-3 font-serif text-lg">{item.title}</h3>
            <p className="mt-1 text-sm text-olive-900/70">{item.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-xl border border-olive-900/10 p-6 text-sm text-olive-900/70">
        <p>
          Los costos y tiempos de entrega varían según la zona y se confirman por WhatsApp antes de
          cerrar el pedido. El pago se coordina también por ese medio: aceptamos transferencia
          bancaria y efectivo.
        </p>
      </div>
    </div>
  )
}
