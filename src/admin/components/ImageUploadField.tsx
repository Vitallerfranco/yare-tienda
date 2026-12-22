import { useState, type ChangeEvent } from 'react'
import { Upload } from 'lucide-react'
import { ProductImage } from '@/components/ui/ProductImage'

interface ImageUploadFieldProps {
  value: string
  onChange: (url: string) => void
  upload: (file: File) => Promise<string>
  label?: string
}

export function ImageUploadField({ value, onChange, upload, label }: ImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false)

  async function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const url = await upload(file)
      onChange(url)
    } catch {
      alert('No se pudo subir la imagen. Revisá que Firebase Storage esté configurado.')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  return (
    <div>
      {label && <label className="mb-1 block text-sm font-medium">{label}</label>}
      <div className="flex items-center gap-3">
        <div className="h-20 w-20 overflow-hidden rounded-lg border border-olive-900/15">
          <ProductImage src={value} alt="" className="h-full w-full object-cover" />
        </div>
        <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-olive-900/20 px-3 py-2 text-sm hover:border-bronze">
          <Upload className="h-4 w-4" />
          {uploading ? 'Subiendo...' : 'Cambiar imagen'}
          <input type="file" accept="image/*" className="hidden" onChange={handleChange} disabled={uploading} />
        </label>
      </div>
    </div>
  )
}
