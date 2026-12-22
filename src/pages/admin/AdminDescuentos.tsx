import { useState, type FormEvent } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useAsyncData } from '@/hooks/useAsyncData'
import {
  getDiscountCodes, createDiscountCode, updateDiscountCode, deleteDiscountCode,
} from '@/lib/firebase/discounts'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { formatPrice } from '@/utils/format'
import type { DiscountCode, DiscountType } from '@/types'

const EMPTY_FORM = {
  code: '',
  type: 'percent' as DiscountType,
  value: 10,
  minSubtotal: '',
  usageLimit: '',
  expiresAt: '',
}

export default function AdminDescuentos() {
  const { data: codes, loading } = useAsyncData(getDiscountCodes, [])
  const [rows, setRows] = useState<DiscountCode[] | null>(null)
  const list = rows ?? codes
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function patchLocal(id: string, patch: Partial<DiscountCode>) {
    setRows((prev) => (prev ?? codes ?? []).map((c) => (c.id === id ? { ...c, ...patch } : c)))
  }

  async function handleToggleActive(code: DiscountCode) {
    const active = !code.active
    patchLocal(code.id, { active })
    try {
      await updateDiscountCode(code.id, { active })
    } catch {
      /* noop in demo mode */
    }
  }

  async function handleDelete(code: DiscountCode) {
    if (!confirm(`¿Eliminar el código "${code.code}"?`)) return
    try {
      await deleteDiscountCode(code.id)
      setRows((prev) => (prev ?? codes ?? []).filter((c) => c.id !== code.id))
    } catch {
      alert('No se pudo eliminar. Revisá que Firebase esté configurado.')
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!form.code.trim()) {
      setError('Ingresá un código.')
      return
    }
    if (form.value <= 0) {
      setError('El valor del descuento tiene que ser mayor a 0.')
      return
    }
    const normalizedCode = form.code.trim().toUpperCase()
    if ((list ?? []).some((c) => c.code === normalizedCode)) {
      setError(`Ya existe un código "${normalizedCode}". Elegí otro nombre.`)
      return
    }
    setSaving(true)
    try {
      const id = await createDiscountCode({
        code: form.code,
        type: form.type,
        value: form.value,
        active: true,
        usageCount: 0,
        createdAt: Date.now(),
        minSubtotal: form.minSubtotal ? Number(form.minSubtotal) : undefined,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : undefined,
        expiresAt: form.expiresAt ? new Date(form.expiresAt).getTime() : undefined,
      })
      setRows((prev) => [
        {
          id,
          code: form.code.trim().toUpperCase(),
          type: form.type,
          value: form.value,
          active: true,
          usageCount: 0,
          createdAt: Date.now(),
          minSubtotal: form.minSubtotal ? Number(form.minSubtotal) : undefined,
          usageLimit: form.usageLimit ? Number(form.usageLimit) : undefined,
          expiresAt: form.expiresAt ? new Date(form.expiresAt).getTime() : undefined,
        },
        ...(prev ?? codes ?? []),
      ])
      setForm(EMPTY_FORM)
      setShowForm(false)
    } catch {
      setError('No se pudo crear el código. Revisá que Firebase esté configurado.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl">Códigos de descuento</h1>
        <Button onClick={() => setShowForm((v) => !v)}>
          <Plus className="h-4 w-4" /> Nuevo código
        </Button>
      </div>
      <p className="mt-2 max-w-2xl text-sm text-olive-900/60">
        Los códigos se aplican en el checkout, antes de coordinar el pedido por WhatsApp. El precio final
        (con el descuento ya aplicado) queda en el mensaje de WhatsApp y en el pedido guardado.
      </p>

      {showForm && (
        <form onSubmit={handleSubmit} className="mt-6 max-w-xl space-y-4 rounded-xl bg-cream p-5 shadow-softer">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Código</label>
              <input
                value={form.code}
                onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
                placeholder="NAVIDAD10"
                className="w-full rounded-lg border border-olive-900/20 bg-white/60 px-3 py-2.5 font-mono outline-none focus:border-bronze"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Tipo</label>
              <select
                value={form.type}
                onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as DiscountType }))}
                className="w-full rounded-lg border border-olive-900/20 bg-white/60 px-3 py-2.5 outline-none focus:border-bronze"
              >
                <option value="percent">Porcentaje (%)</option>
                <option value="fixed">Monto fijo ($)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium">
                {form.type === 'percent' ? 'Porcentaje de descuento' : 'Monto de descuento'}
              </label>
              <input
                type="number"
                value={form.value}
                onChange={(e) => setForm((f) => ({ ...f, value: Number(e.target.value) }))}
                className="w-full rounded-lg border border-olive-900/20 bg-white/60 px-3 py-2.5 outline-none focus:border-bronze"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Compra mínima (opcional)</label>
              <input
                type="number"
                value={form.minSubtotal}
                onChange={(e) => setForm((f) => ({ ...f, minSubtotal: e.target.value }))}
                className="w-full rounded-lg border border-olive-900/20 bg-white/60 px-3 py-2.5 outline-none focus:border-bronze"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Límite de usos (opcional)</label>
              <input
                type="number"
                value={form.usageLimit}
                onChange={(e) => setForm((f) => ({ ...f, usageLimit: e.target.value }))}
                className="w-full rounded-lg border border-olive-900/20 bg-white/60 px-3 py-2.5 outline-none focus:border-bronze"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Vence el (opcional)</label>
              <input
                type="date"
                value={form.expiresAt}
                onChange={(e) => setForm((f) => ({ ...f, expiresAt: e.target.value }))}
                className="w-full rounded-lg border border-olive-900/20 bg-white/60 px-3 py-2.5 outline-none focus:border-bronze"
              />
            </div>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex gap-3">
            <Button type="submit" disabled={saving}>{saving ? 'Guardando...' : 'Crear código'}</Button>
            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancelar</Button>
          </div>
        </form>
      )}

      <div className="mt-6 overflow-x-auto rounded-xl bg-cream shadow-softer">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-olive-900/10 text-left text-xs uppercase tracking-wide text-olive-900/50">
              <th className="p-3">Código</th>
              <th className="p-3">Descuento</th>
              <th className="p-3">Usos</th>
              <th className="p-3">Vence</th>
              <th className="p-3">Activo</th>
              <th className="p-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={6} className="p-6 text-center text-olive-900/50">Cargando...</td></tr>
            )}
            {!loading && (list ?? []).length === 0 && (
              <tr><td colSpan={6} className="p-6 text-center text-olive-900/50">Todavía no creaste ningún código.</td></tr>
            )}
            {(list ?? []).map((code) => (
              <tr key={code.id} className="border-b border-olive-900/5 last:border-0">
                <td className="p-3 font-mono font-medium">{code.code}</td>
                <td className="p-3">
                  {code.type === 'percent' ? `${code.value}%` : formatPrice(code.value)}
                  {code.minSubtotal ? (
                    <p className="text-xs text-olive-900/50">desde {formatPrice(code.minSubtotal)}</p>
                  ) : null}
                </td>
                <td className="p-3">
                  {code.usageCount}{code.usageLimit ? ` / ${code.usageLimit}` : ''}
                </td>
                <td className="p-3 text-olive-900/70">
                  {code.expiresAt ? new Date(code.expiresAt).toLocaleDateString('es-AR') : '—'}
                </td>
                <td className="p-3">
                  <button
                    onClick={() => handleToggleActive(code)}
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      code.active ? 'bg-olive-900/10 text-olive-900' : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {code.active ? 'Activo' : 'Pausado'}
                  </button>
                </td>
                <td className="p-3">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => handleDelete(code)} className="p-1.5 text-olive-900/60 hover:text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!loading && (list ?? []).some((c) => c.active) && (
        <p className="mt-3 text-xs text-olive-900/50">
          <Badge tone="bronze">Tip</Badge> Compartí el código con tus clientes (WhatsApp, Instagram) para que lo usen en el checkout.
        </p>
      )}
    </div>
  )
}
