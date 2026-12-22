import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowUp, ArrowDown, Plus, Trash2, Upload, X } from 'lucide-react'
import { useAsyncData } from '@/hooks/useAsyncData'
import { getCategories } from '@/lib/firebase/categories'
import { getProductById, getProductBySlug, createProduct, updateProduct } from '@/lib/firebase/products'
import { uploadProductImage } from '@/lib/firebase/storage'
import { Button } from '@/components/ui/Button'
import { ProductImage } from '@/components/ui/ProductImage'
import { slugify } from '@/utils/format'
import type { Product, ProductVariant } from '@/types'

const EMPTY_PRODUCT: Omit<Product, 'id'> = {
  slug: '',
  name: '',
  description: '',
  materials: '',
  measurements: '',
  careInstructions: '',
  categoryId: '',
  images: [],
  priceRetail: 0,
  salePrice: undefined,
  priceWholesale: 0,
  wholesaleMinQty: 6,
  stock: 0,
  variants: [],
  featured: false,
  active: true,
  tags: [],
  createdAt: Date.now(),
  updatedAt: Date.now(),
}

export default function AdminProductoForm() {
  const { id } = useParams<{ id: string }>()
  const isEditing = Boolean(id) && id !== 'nuevo'
  const navigate = useNavigate()
  const { data: categories } = useAsyncData(getCategories, [])
  const { data: existing } = useAsyncData(() => (isEditing ? getProductById(id!) : Promise.resolve(null)), [id])

  const [form, setForm] = useState<Omit<Product, 'id'>>(EMPTY_PRODUCT)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [slugEdited, setSlugEdited] = useState(false)
  const [error, setError] = useState('')

  const isMatesCategory = (categories ?? []).find((c) => c.id === form.categoryId)?.slug === 'mates'

  useEffect(() => {
    if (existing) {
      setForm(existing)
      setSlugEdited(true)
    }
  }, [existing])

  function update<K extends keyof Omit<Product, 'id'>>(key: K, value: Omit<Product, 'id'>[K]) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function handleNameChange(value: string) {
    update('name', value)
    if (!slugEdited) update('slug', slugify(value))
  }

  async function handleImageUpload(e: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    if (files.length === 0) return
    setUploading(true)
    try {
      const productId = id && isEditing ? id : `temp-${Date.now()}`
      const urls = await Promise.all(files.map((file) => uploadProductImage(file, productId)))
      update('images', [...form.images, ...urls])
    } catch {
      alert('No se pudo subir la imagen. Revisá que Firebase Storage esté configurado.')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  function removeImage(index: number) {
    update('images', form.images.filter((_, i) => i !== index))
  }

  function moveImage(index: number, dir: -1 | 1) {
    const next = [...form.images]
    const target = index + dir
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    update('images', next)
  }

  function addVariant() {
    const variant: ProductVariant = { id: crypto.randomUUID(), name: '', stock: 0 }
    update('variants', [...form.variants, variant])
  }

  function updateVariant(vid: string, patch: Partial<ProductVariant>) {
    update('variants', form.variants.map((v) => (v.id === vid ? { ...v, ...patch } : v)))
  }

  function removeVariant(vid: string) {
    update('variants', form.variants.filter((v) => v.id !== vid))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!form.categoryId) {
      setError('Elegí una categoría.')
      return
    }
    setSaving(true)
    try {
      const existingWithSlug = await getProductBySlug(form.slug)
      if (existingWithSlug && existingWithSlug.id !== id) {
        setError(`Ya hay otro producto con la URL "${form.slug}". Cambiá el nombre o el slug.`)
        setSaving(false)
        return
      }
      // Los mates no muestran medidas en la ficha de producto: no guardamos
      // un valor que quedaría oculto e inconsistente con lo que se ve.
      const payload = isMatesCategory ? { ...form, measurements: '' } : form
      if (isEditing && id) {
        await updateProduct(id, payload)
      } else {
        await createProduct(payload)
      }
      navigate('/admin/productos')
    } catch {
      setError('No se pudo guardar. Revisá que Firebase esté configurado.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-3xl">
      <h1 className="font-serif text-3xl">{isEditing ? 'Editar producto' : 'Nuevo producto'}</h1>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <div>
          <label className="mb-1 block text-sm font-medium">Nombre</label>
          <input
            required
            value={form.name}
            onChange={(e) => handleNameChange(e.target.value)}
            className="w-full rounded-lg border border-olive-900/20 bg-cream px-3 py-2.5 outline-none focus:border-bronze"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Slug (URL)</label>
          <input
            required
            value={form.slug}
            onChange={(e) => {
              setSlugEdited(true)
              update('slug', slugify(e.target.value))
            }}
            className="w-full rounded-lg border border-olive-900/20 bg-cream px-3 py-2.5 font-mono text-sm outline-none focus:border-bronze"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Descripción</label>
          <textarea
            rows={4}
            value={form.description}
            onChange={(e) => update('description', e.target.value)}
            className="w-full rounded-lg border border-olive-900/20 bg-cream px-3 py-2.5 outline-none focus:border-bronze"
          />
        </div>

        <div className={`grid gap-4 ${isMatesCategory ? 'grid-cols-1' : 'grid-cols-2'}`}>
          <div>
            <label className="mb-1 block text-sm font-medium">Materiales</label>
            <input
              value={form.materials}
              onChange={(e) => update('materials', e.target.value)}
              className="w-full rounded-lg border border-olive-900/20 bg-cream px-3 py-2.5 outline-none focus:border-bronze"
            />
          </div>
          {!isMatesCategory && (
            <div>
              <label className="mb-1 block text-sm font-medium">Medidas</label>
              <input
                value={form.measurements}
                onChange={(e) => update('measurements', e.target.value)}
                className="w-full rounded-lg border border-olive-900/20 bg-cream px-3 py-2.5 outline-none focus:border-bronze"
              />
            </div>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Cuidados / curado</label>
          <textarea
            rows={3}
            value={form.careInstructions}
            onChange={(e) => update('careInstructions', e.target.value)}
            className="w-full rounded-lg border border-olive-900/20 bg-cream px-3 py-2.5 outline-none focus:border-bronze"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Categoría</label>
          <select
            required
            value={form.categoryId}
            onChange={(e) => update('categoryId', e.target.value)}
            className="w-full rounded-lg border border-olive-900/20 bg-cream px-3 py-2.5 outline-none focus:border-bronze"
          >
            <option value="">Elegir categoría...</option>
            {(categories ?? []).map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-sm font-medium">Precio minorista</label>
            <input
              type="number"
              required
              value={form.priceRetail}
              onChange={(e) => update('priceRetail', Number(e.target.value))}
              className="w-full rounded-lg border border-olive-900/20 bg-cream px-3 py-2.5 outline-none focus:border-bronze"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Precio de oferta</label>
            <input
              type="number"
              placeholder="Dejar vacío si no hay oferta"
              value={form.salePrice ?? ''}
              onChange={(e) => update('salePrice', e.target.value === '' ? undefined : Number(e.target.value))}
              className="w-full rounded-lg border border-olive-900/20 bg-cream px-3 py-2.5 outline-none focus:border-bronze"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Precio mayorista</label>
            <input
              type="number"
              required
              value={form.priceWholesale}
              onChange={(e) => update('priceWholesale', Number(e.target.value))}
              className="w-full rounded-lg border border-olive-900/20 bg-cream px-3 py-2.5 outline-none focus:border-bronze"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Mín. mayorista</label>
            <input
              type="number"
              required
              value={form.wholesaleMinQty}
              onChange={(e) => update('wholesaleMinQty', Number(e.target.value))}
              className="w-full rounded-lg border border-olive-900/20 bg-cream px-3 py-2.5 outline-none focus:border-bronze"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Stock</label>
            <input
              type="number"
              required
              value={form.stock}
              onChange={(e) => update('stock', Number(e.target.value))}
              className="w-full rounded-lg border border-olive-900/20 bg-cream px-3 py-2.5 outline-none focus:border-bronze"
            />
          </div>
        </div>

        <div className="flex gap-6">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.featured} onChange={(e) => update('featured', e.target.checked)} className="accent-bronze" />
            Destacado
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.active} onChange={(e) => update('active', e.target.checked)} className="accent-bronze" />
            Activo
          </label>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium">Imágenes</label>
          <div className="flex flex-wrap gap-3">
            {form.images.map((img, i) => (
              <div key={img + i} className="relative h-24 w-24 overflow-hidden rounded-lg border border-olive-900/15">
                <ProductImage src={img} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-x-0 bottom-0 flex justify-center gap-1 bg-olive-950/70 p-1">
                  <button type="button" onClick={() => moveImage(i, -1)} className="text-cream/80 hover:text-cream">
                    <ArrowUp className="h-3 w-3" />
                  </button>
                  <button type="button" onClick={() => moveImage(i, 1)} className="text-cream/80 hover:text-cream">
                    <ArrowDown className="h-3 w-3" />
                  </button>
                  <button type="button" onClick={() => removeImage(i)} className="text-cream/80 hover:text-red-400">
                    <X className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
            <label className="flex h-24 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-olive-900/20 text-olive-900/50 hover:border-bronze hover:text-bronze">
              <Upload className="h-5 w-5" />
              <span className="text-xs">{uploading ? 'Subiendo...' : 'Subir'}</span>
              <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} disabled={uploading} />
            </label>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="block text-sm font-medium">Variantes</label>
            <button type="button" onClick={addVariant} className="flex items-center gap-1 text-sm text-bronze">
              <Plus className="h-3.5 w-3.5" /> Agregar
            </button>
          </div>
          <div className="mt-2 space-y-2">
            {form.variants.map((v) => (
              <div key={v.id} className="flex items-center gap-2">
                <input
                  placeholder="Nombre (ej. Color, tamaño)"
                  value={v.name}
                  onChange={(e) => updateVariant(v.id, { name: e.target.value })}
                  className="flex-1 rounded-lg border border-olive-900/20 bg-cream px-3 py-2 text-sm outline-none focus:border-bronze"
                />
                <input
                  type="number"
                  placeholder="Stock"
                  value={v.stock}
                  onChange={(e) => updateVariant(v.id, { stock: Number(e.target.value) })}
                  className="w-24 rounded-lg border border-olive-900/20 bg-cream px-3 py-2 text-sm outline-none focus:border-bronze"
                />
                <button type="button" onClick={() => removeVariant(v.id)} className="p-1.5 text-olive-900/50 hover:text-red-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex gap-3">
          <Button type="submit" size="lg" disabled={saving}>
            {saving ? 'Guardando...' : 'Guardar producto'}
          </Button>
          <Button type="button" variant="outline" size="lg" onClick={() => navigate('/admin/productos')}>
            Cancelar
          </Button>
        </div>
      </form>
    </div>
  )
}
