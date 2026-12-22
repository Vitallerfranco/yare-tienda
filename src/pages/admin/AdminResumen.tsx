import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Package, ClipboardList, AlertTriangle, TrendingUp, Plus, Pencil } from 'lucide-react'
import { useAsyncData } from '@/hooks/useAsyncData'
import { getOrders } from '@/lib/firebase/orders'
import { getAllProductsAdmin } from '@/lib/firebase/products'
import { ButtonLink } from '@/components/ui/Button'
import { formatPrice } from '@/utils/format'

function StatCard({ icon: Icon, label, value }: { icon: typeof Package; label: string; value: string | number }) {
  return (
    <div className="rounded-xl bg-cream p-5 shadow-softer">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-bronze/10">
        <Icon className="h-4 w-4 text-bronze" strokeWidth={1.75} />
      </span>
      <p className="mt-3 font-sans text-2xl font-bold">{value}</p>
      <p className="text-sm text-olive-900/60">{label}</p>
    </div>
  )
}

export default function AdminResumen() {
  const { data: orders } = useAsyncData(getOrders, [])
  const { data: products } = useAsyncData(getAllProductsAdmin, [])

  const stats = useMemo(() => {
    const now = new Date()
    const monthOrders = (orders ?? []).filter((o) => {
      const d = new Date(o.createdAt)
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
    })
    const pending = (orders ?? []).filter((o) => o.status === 'pendiente')
    const outOfStock = (products ?? []).filter((p) => p.stock <= 0)

    const counts = new Map<string, number>()
    for (const order of orders ?? []) {
      for (const item of order.items) {
        counts.set(item.name, (counts.get(item.name) ?? 0) + item.quantity)
      }
    }
    const topProducts = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)

    return {
      monthCount: monthOrders.length,
      monthTotal: monthOrders.reduce((sum, o) => sum + (o.total ?? o.subtotal), 0),
      pendingCount: pending.length,
      outOfStock,
      topProducts,
    }
  }, [orders, products])

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-3xl">Resumen</h1>
        <div className="flex gap-2">
          <ButtonLink to="/admin/productos/nuevo" size="sm">
            <Plus className="h-4 w-4" /> Nuevo producto
          </ButtonLink>
          <Link
            to="/admin/pedidos"
            className="inline-flex items-center gap-2 rounded-lg border border-olive-900/20 px-3 py-2 text-sm font-medium hover:border-bronze"
          >
            <ClipboardList className="h-4 w-4" /> Ver pedidos
          </Link>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={ClipboardList} label="Pedidos este mes" value={stats.monthCount} />
        <StatCard icon={TrendingUp} label="Facturado este mes" value={formatPrice(stats.monthTotal)} />
        <StatCard icon={ClipboardList} label="Pedidos pendientes" value={stats.pendingCount} />
        <StatCard icon={AlertTriangle} label="Sin stock" value={stats.outOfStock.length} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl bg-cream p-5 shadow-softer">
          <h2 className="font-serif text-lg">Productos más pedidos</h2>
          <ol className="mt-3 space-y-2 text-sm">
            {stats.topProducts.length === 0 && <li className="text-olive-900/50">Todavía no hay pedidos.</li>}
            {stats.topProducts.map(([name, qty]) => (
              <li key={name} className="flex justify-between">
                <span>{name}</span>
                <span className="font-medium">{qty}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-xl bg-cream p-5 shadow-softer">
          <h2 className="font-serif text-lg">Sin stock</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {stats.outOfStock.length === 0 && <li className="text-olive-900/50">Todo con stock disponible.</li>}
            {stats.outOfStock.map((p) => (
              <li key={p.id}>
                <Link
                  to={`/admin/productos/${p.id}`}
                  className="flex items-center justify-between gap-2 text-olive-900/80 hover:text-bronze"
                >
                  <span className="flex items-center gap-2">
                    <Package className="h-3.5 w-3.5" /> {p.name}
                  </span>
                  <Pencil className="h-3.5 w-3.5 opacity-50" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
