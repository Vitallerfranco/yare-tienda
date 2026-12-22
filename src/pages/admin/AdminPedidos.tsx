import { useMemo, useState } from 'react'
import { Download, MessageCircle, X } from 'lucide-react'
import { useAsyncData } from '@/hooks/useAsyncData'
import { getOrders, updateOrderStatus } from '@/lib/firebase/orders'
import { formatPrice } from '@/utils/format'
import { buildWhatsAppUrl } from '@/utils/whatsapp'
import type { Order, OrderStatus } from '@/types'

const STATUS_OPTIONS: OrderStatus[] = ['pendiente', 'confirmado', 'enviado', 'entregado', 'cancelado']

const STATUS_LABELS: Record<OrderStatus, string> = {
  pendiente: 'Pendiente',
  confirmado: 'Confirmado',
  enviado: 'Enviado',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
}

const STATUS_TONES: Record<OrderStatus, string> = {
  pendiente: 'bg-amber-100 text-amber-800',
  confirmado: 'bg-blue-100 text-blue-800',
  enviado: 'bg-purple-100 text-purple-800',
  entregado: 'bg-green-100 text-green-800',
  cancelado: 'bg-red-100 text-red-700',
}

function toCsv(orders: Order[]): string {
  const header = ['Pedido', 'Fecha', 'Cliente', 'Teléfono', 'Localidad', 'Entrega', 'Subtotal', 'Código', 'Descuento', 'Total', 'Estado']
  const rows = orders.map((o) => [
    o.orderNumber,
    new Date(o.createdAt).toLocaleString('es-AR'),
    o.customerName,
    o.customerPhone,
    `${o.locality}, ${o.province}`,
    o.deliveryMethod,
    String(o.subtotal),
    o.discountCode ?? '',
    o.discountAmount ? String(o.discountAmount) : '',
    String(o.total ?? o.subtotal),
    o.status,
  ])
  return [header, ...rows].map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n')
}

export default function AdminPedidos() {
  const { data, loading } = useAsyncData(getOrders, [])
  const [orders, setOrders] = useState<Order[] | null>(null)
  const list = orders ?? data ?? []
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'todos'>('todos')
  const [selected, setSelected] = useState<Order | null>(null)

  const filtered = useMemo(
    () => (statusFilter === 'todos' ? list : list.filter((o) => o.status === statusFilter)),
    [list, statusFilter],
  )

  async function handleStatusChange(order: Order, status: OrderStatus) {
    setOrders(list.map((o) => (o.id === order.id ? { ...o, status } : o)))
    try {
      await updateOrderStatus(order.id, status)
    } catch {
      /* noop in demo mode */
    }
  }

  function handleExport() {
    const csv = toCsv(filtered)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `pedidos-yare-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-3xl">Pedidos</h1>
        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as OrderStatus | 'todos')}
            className="rounded-lg border border-olive-900/20 bg-cream px-3 py-2 text-sm outline-none focus:border-bronze"
          >
            <option value="todos">Todos los estados</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
            ))}
          </select>
          <button onClick={handleExport} className="flex items-center gap-2 rounded-lg border border-olive-900/20 px-3 py-2 text-sm hover:border-bronze">
            <Download className="h-4 w-4" /> Exportar CSV
          </button>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl bg-cream shadow-softer">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-olive-900/10 text-left text-xs uppercase tracking-wide text-olive-900/50">
              <th className="p-3">Pedido</th>
              <th className="p-3">Fecha</th>
              <th className="p-3">Cliente</th>
              <th className="p-3">Total</th>
              <th className="p-3">Estado</th>
              <th className="p-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan={6} className="p-6 text-center text-olive-900/50">Cargando...</td></tr>}
            {!loading && filtered.length === 0 && (
              <tr><td colSpan={6} className="p-6 text-center text-olive-900/50">No hay pedidos con ese filtro.</td></tr>
            )}
            {filtered.map((order) => (
              <tr key={order.id} className="border-b border-olive-900/5 last:border-0">
                <td className="p-3 font-medium">
                  <button onClick={() => setSelected(order)} className="hover:text-bronze">#{order.orderNumber}</button>
                </td>
                <td className="p-3 text-olive-900/70">{new Date(order.createdAt).toLocaleDateString('es-AR')}</td>
                <td className="p-3">{order.customerName}</td>
                <td className="p-3">
                  {formatPrice(order.total ?? order.subtotal)}
                  {order.discountCode && (
                    <p className="text-xs text-bronze">{order.discountCode}</p>
                  )}
                </td>
                <td className="p-3">
                  <select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order, e.target.value as OrderStatus)}
                    className={`rounded-full border-0 px-2.5 py-1 text-xs font-medium ${STATUS_TONES[order.status]}`}
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                    ))}
                  </select>
                </td>
                <td className="p-3 text-right">
                  <a
                    href={buildWhatsAppUrl(order.customerPhone, '')}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-olive-900/60 hover:text-bronze"
                  >
                    <MessageCircle className="h-4 w-4" /> Chat
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-olive-950/50 p-4" onClick={() => setSelected(null)}>
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-xl bg-cream p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl">Pedido #{selected.orderNumber}</h2>
              <button onClick={() => setSelected(null)}><X className="h-5 w-5" /></button>
            </div>
            <dl className="mt-4 space-y-1 text-sm">
              <div className="flex justify-between"><dt className="text-olive-900/60">Cliente</dt><dd>{selected.customerName}</dd></div>
              <div className="flex justify-between"><dt className="text-olive-900/60">Teléfono</dt><dd>{selected.customerPhone}</dd></div>
              <div className="flex justify-between"><dt className="text-olive-900/60">Entrega</dt><dd>{selected.locality}, {selected.province}</dd></div>
              <div className="flex justify-between"><dt className="text-olive-900/60">Nota</dt><dd>{selected.note || '—'}</dd></div>
            </dl>
            <ul className="mt-4 divide-y divide-olive-900/10 border-t border-olive-900/10">
              {selected.items.map((item, i) => (
                <li key={i} className="flex justify-between py-2 text-sm">
                  <span>{item.quantity}x {item.name}{item.variant ? ` (${item.variant})` : ''}</span>
                  <span>{formatPrice(item.unitPrice * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-2 space-y-1 border-t border-olive-900/10 pt-3 text-sm">
              <div className="flex justify-between">
                <span className="text-olive-900/60">Subtotal</span>
                <span>{formatPrice(selected.subtotal)}</span>
              </div>
              {selected.discountCode && (
                <div className="flex justify-between text-bronze">
                  <span>Descuento ({selected.discountCode})</span>
                  <span>-{formatPrice(selected.discountAmount ?? 0)}</span>
                </div>
              )}
              <div className="flex justify-between font-medium">
                <span>Total</span>
                <span>{formatPrice(selected.total ?? selected.subtotal)}</span>
              </div>
            </div>
            <a
              href={buildWhatsAppUrl(selected.customerPhone, '')}
              target="_blank"
              rel="noreferrer"
              className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-olive-900 py-2.5 text-sm font-medium text-cream hover:bg-olive-950"
            >
              <MessageCircle className="h-4 w-4" /> Abrir chat de WhatsApp
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
