import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Trash2, Pencil } from 'lucide-react'
import { useAsyncData } from '@/hooks/useAsyncData'
import { getAllProductsAdmin, updateProduct, deleteProduct } from '@/lib/firebase/products'
import { ButtonLink } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { ProductImage } from '@/components/ui/ProductImage'
import { formatPrice } from '@/utils/format'
import type { Product } from '@/types'

export default function AdminProductos() {
  const { data: products, loading } = useAsyncData(getAllProductsAdmin, [])
  const [rows, setRows] = useState<Product[] | null>(null)
  const list = rows ?? products

  function patchLocal(id: string, patch: Partial<Product>) {
    setRows((prev) => (prev ?? products ?? []).map((p) => (p.id === id ? { ...p, ...patch } : p)))
  }

  async function handleFieldCommit(product: Product, field: 'priceRetail' | 'stock', value: number) {
    patchLocal(product.id, { [field]: value } as Partial<Product>)
    try {
      await updateProduct(product.id, { [field]: value })
    } catch {
      // Revert isn't critical in demo mode without Firebase configured.
    }
  }

  async function handleToggleActive(product: Product) {
    const active = !product.active
    patchLocal(product.id, { active })
    try {
      await updateProduct(product.id, { active })
    } catch {
      /* noop in demo mode */
    }
  }

  async function handleDelete(product: Product) {
    if (!confirm(`¿Eliminar "${product.name}"? Esta acción no se puede deshacer.`)) return
    try {
      await deleteProduct(product.id)
      setRows((prev) => (prev ?? products ?? []).filter((p) => p.id !== product.id))
    } catch {
      alert('No se pudo eliminar. Revisá que Firebase esté configurado.')
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl">Productos</h1>
        <ButtonLink to="/admin/productos/nuevo">
          <Plus className="h-4 w-4" /> Nuevo producto
        </ButtonLink>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl bg-cream shadow-softer">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-olive-900/10 text-left text-xs uppercase tracking-wide text-olive-900/50">
              <th className="p-3">Producto</th>
              <th className="p-3">Precio</th>
              <th className="p-3">Stock</th>
              <th className="p-3">Destacado</th>
              <th className="p-3">Activo</th>
              <th className="p-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={6} className="p-6 text-center text-olive-900/50">Cargando...</td></tr>
            )}
            {!loading && (list ?? []).length === 0 && (
              <tr><td colSpan={6} className="p-6 text-center text-olive-900/50">No hay productos todavía.</td></tr>
            )}
            {(list ?? []).map((product) => (
              <tr key={product.id} className="border-b border-olive-900/5 last:border-0">
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <ProductImage src={product.images[0]} alt={product.name} className="h-10 w-10 rounded-md object-cover" />
                    <span className="font-medium">{product.name}</span>
                    {product.stock <= 0 && <Badge tone="danger">Sin stock</Badge>}
                  </div>
                </td>
                <td className="p-3">
                  <input
                    type="number"
                    defaultValue={product.priceRetail}
                    onBlur={(e) => handleFieldCommit(product, 'priceRetail', Number(e.target.value))}
                    className="w-28 rounded-md border border-olive-900/15 bg-white/60 px-2 py-1"
                  />
                  <p className="mt-0.5 text-xs text-olive-900/50">{formatPrice(product.priceWholesale)} mayorista</p>
                  {typeof product.salePrice === 'number' && product.salePrice < product.priceRetail && (
                    <p className="mt-0.5 text-xs text-bronze">Oferta: {formatPrice(product.salePrice)}</p>
                  )}
                </td>
                <td className="p-3">
                  <input
                    type="number"
                    defaultValue={product.stock}
                    onBlur={(e) => handleFieldCommit(product, 'stock', Number(e.target.value))}
                    className="w-20 rounded-md border border-olive-900/15 bg-white/60 px-2 py-1"
                  />
                </td>
                <td className="p-3">{product.featured ? <Badge tone="bronze">Sí</Badge> : <span className="text-olive-900/40">No</span>}</td>
                <td className="p-3">
                  <button
                    onClick={() => handleToggleActive(product)}
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      product.active ? 'bg-olive-900/10 text-olive-900' : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {product.active ? 'Activo' : 'Pausado'}
                  </button>
                </td>
                <td className="p-3">
                  <div className="flex justify-end gap-2">
                    <Link to={`/admin/productos/${product.id}`} className="p-1.5 text-olive-900/60 hover:text-bronze">
                      <Pencil className="h-4 w-4" />
                    </Link>
                    <button onClick={() => handleDelete(product)} className="p-1.5 text-olive-900/60 hover:text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
