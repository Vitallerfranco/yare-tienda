import { useMemo } from 'react'
import { Package, ClipboardList, AlertTriangle, TrendingUp } from 'lucide-react'
import { useAsyncData } from '@/hooks/useAsyncData'
import { getOrders } from '@/lib/firebase/orders'
import { getAllProductsAdmin } from '@/lib/firebase/products'
import { formatPrice } from '@/utils/format'

function StatCard({ icon: Icon, label, value }: { icon: typeof Package; label: string; value: string | number }) {
  return (
    <div className="rounded-xl bg-cream p-5 shadow-softer">
      <Icon className="h-5 w-5 text-bronze" />
      <p className="mt-3 text-2xl font-serif">{value}</p>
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
      monthTotal: monthOrders.reduce((sum, o) => sum + o.subtotal, 0),
      pendingCount: pending.length,
      outOfStock,
      topProducts,
    }
  }, [orders, products])

  return (
    <div>
      <h1 className="font-serif text-3xl">Resumen</h1>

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
              <li key={p.id} className="flex items-center gap-2 text-olive-900/80">
                <Package className="h-3.5 w-3.5" /> {p.name}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
