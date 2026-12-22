import { Truck, Tags, MessageCircleHeart } from 'lucide-react'

const BENEFITS = [
  { icon: Truck, text: 'Envíos a todo el país' },
  { icon: Tags, text: 'Precios por mayor y menor' },
  { icon: MessageCircleHeart, text: 'Atención personalizada por WhatsApp' },
]

export function BenefitsBar() {
  return (
    <div className="border-b border-olive-900/10 bg-beige/40">
      <div className="container-yare flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-center sm:gap-10">
        {BENEFITS.map(({ icon: Icon, text }) => (
          <div key={text} className="flex items-center justify-center gap-2 text-sm font-medium text-olive-900 sm:justify-start">
            <Icon className="h-4 w-4 text-bronze" aria-hidden="true" />
            {text}
          </div>
        ))}
      </div>
    </div>
  )
}
