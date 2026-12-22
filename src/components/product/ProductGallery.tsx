import { useState } from 'react'
import { ProductImage } from '@/components/ui/ProductImage'

interface ProductGalleryProps {
  images: string[]
  name: string
}

export function ProductGallery({ images, name }: ProductGalleryProps) {
  const [active, setActive] = useState(0)
  const [zoomed, setZoomed] = useState(false)
  const [origin, setOrigin] = useState('50% 50%')

  const list = images.length > 0 ? images : ['/images/products/placeholder.jpg']

  return (
    <div>
      <div
        className="relative aspect-square cursor-zoom-in overflow-hidden rounded-xl bg-white/40"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect()
          const x = ((e.clientX - rect.left) / rect.width) * 100
          const y = ((e.clientY - rect.top) / rect.height) * 100
          setOrigin(`${x}% ${y}%`)
        }}
        onMouseEnter={() => setZoomed(true)}
        onMouseLeave={() => setZoomed(false)}
      >
        <ProductImage
          src={list[active]}
          alt={`${name} — foto ${active + 1}`}
          width={600}
          height={600}
          loading="eager"
          className="h-full w-full object-cover transition-transform duration-200"
        />
        {zoomed && (
          <div
            className="pointer-events-none absolute inset-0 bg-no-repeat"
            style={{
              backgroundImage: `url(${list[active]})`,
              backgroundSize: '200%',
              backgroundPosition: origin,
            }}
          />
        )}
      </div>

      {list.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {list.map((img, i) => (
            <button
              key={img + i}
              onClick={() => setActive(i)}
              aria-label={`Ver foto ${i + 1} de ${name}`}
              className={`aspect-square overflow-hidden rounded-lg border-2 transition-colors ${
                i === active ? 'border-bronze' : 'border-transparent'
              }`}
            >
              <ProductImage src={img} alt="" width={100} height={100} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
