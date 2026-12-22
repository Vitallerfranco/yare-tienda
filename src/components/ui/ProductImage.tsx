import { useState } from 'react'
import { Leaf } from 'lucide-react'

interface ProductImageProps {
  src?: string
  alt: string
  className?: string
  width?: number
  height?: number
  loading?: 'lazy' | 'eager'
}

/**
 * Renders a product photo, falling back to a branded placeholder when the
 * image is missing (seed data ships without real photography).
 */
export function ProductImage({ src, alt, className = '', width, height, loading = 'lazy' }: ProductImageProps) {
  const [failed, setFailed] = useState(!src || src.includes('placeholder'))

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center overflow-hidden bg-gradient-to-br from-olive-900 to-olive-950 ${className}`}
      >
        <Leaf className="h-10 w-10 text-cream/40" strokeWidth={1.25} aria-hidden="true" />
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      className={className}
      onError={() => setFailed(true)}
    />
  )
}
