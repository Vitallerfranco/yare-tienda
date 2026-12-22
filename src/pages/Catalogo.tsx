import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, X } from 'lucide-react'
import { SEO } from '@/components/SEO'
import { ProductCard } from '@/components/product/ProductCard'
import { useAsyncData } from '@/hooks/useAsyncData'
import { getProducts } from '@/lib/firebase/products'
import { getCategories } from '@/lib/firebase/categories'
import { useSiteConfigStore } from '@/store/siteConfigStore'

type SortOption = 'mas-vendidos' | 'menor-precio' | 'mayor-precio' | 'novedades'

const SORT_LABELS: Record<SortOption, string> = {
  'mas-vendidos': 'Más vendidos',
  'menor-precio': 'Menor precio',
  'mayor-precio': 'Mayor precio',
  novedades: 'Novedades',
}

export default function Catalogo() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)

  const categorySlug = searchParams.get('categoria') ?? ''
  const search = searchParams.get('q') ?? ''
  const sort = (searchParams.get('orden') as SortOption) || 'mas-vendidos'
  const inStockOnly = searchParams.get('stock') === '1'
  const maxPrice = Number(searchParams.get('precioMax') ?? 0)

  const { data: products, loading } = useAsyncData(getProducts, [])
  const { data: categories } = useAsyncData(getCategories, [])
  const storePaused = useSiteConfigStore((s) => s.config.storePaused)

  function updateParam(key: string, value: string | null) {
    const next = new URLSearchParams(searchParams)
    if (!value) next.delete(key)
    else next.set(key, value)
    setSearchParams(next)
  }

  const filtered = useMemo(() => {
    let list = products ?? []
    if (categorySlug) {
      const cat = categories?.find((c) => c.slug === categorySlug)
      if (cat) list = list.filter((p) => p.categoryId === cat.id)
    }
    if (search) {
      const q = search.toLowerCase()
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q))
    }
    if (inStockOnly) list = list.filter((p) => p.stock > 0)
    if (maxPrice > 0) list = list.filter((p) => p.priceRetail <= maxPrice)

    const sorted = [...list]
    if (sort === 'menor-precio') sorted.sort((a, b) => a.priceRetail - b.priceRetail)
    else if (sort === 'mayor-precio') sorted.sort((a, b) => b.priceRetail - a.priceRetail)
    else if (sort === 'novedades') sorted.sort((a, b) => b.createdAt - a.createdAt)
    else sorted.sort((a, b) => Number(b.featured) - Number(a.featured))
    return sorted
  }, [products, categories, categorySlug, search, inStockOnly, maxPrice, sort])

  const activeCategory = categories?.find((c) => c.slug === categorySlug)

  if (storePaused.enabled) {
    return (
      <div className="container-yare flex flex-col items-center gap-3 py-28 text-center">
        <SEO title="Catálogo" description="Catálogo de Yaré temporalmente en pausa." noIndex />
        <h1 className="font-serif text-3xl">Estamos de pausa</h1>
        <p className="max-w-md text-olive-900/70">{storePaused.message}</p>
      </div>
    )
  }

  return (
    <div className="container-yare py-10 sm:py-14">
      <SEO
        title={activeCategory ? activeCategory.name : 'Catálogo de mates y accesorios'}
        description="Explorá todo el catálogo de Yaré: mates, materas y combos de regalo. Filtrá por categoría, precio y disponibilidad."
        path="/productos"
      />

      <div className="flex flex-col gap-1 pb-8">
        <h1 className="font-serif text-3xl sm:text-4xl">{activeCategory ? activeCategory.name : 'Catálogo'}</h1>
        <p className="text-sm text-olive-900/60">{filtered.length} productos</p>
      </div>

      <div className="flex flex-col gap-8 lg:flex-row">
        <aside className="shrink-0 lg:w-64">
          <button
            onClick={() => setFiltersOpen((v) => !v)}
            className="mb-4 flex w-full items-center justify-between rounded-lg border border-olive-900/20 px-4 py-2.5 text-sm font-medium lg:hidden"
          >
            <span className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4" /> Filtros
            </span>
          </button>

          <div className={`${filtersOpen ? 'block' : 'hidden'} space-y-7 lg:block`}>
            <input
              type="search"
              placeholder="Buscar productos..."
              defaultValue={search}
              onChange={(e) => updateParam('q', e.target.value || null)}
              className="w-full rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2 text-sm outline-none focus:border-bronze"
            />

            <div>
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-olive-900/70">Categoría</h3>
              <ul className="space-y-1.5">
                <li>
                  <button
                    onClick={() => updateParam('categoria', null)}
                    className={`text-sm ${!categorySlug ? 'font-semibold text-bronze' : 'text-olive-900/80 hover:text-bronze'}`}
                  >
                    Todas
                  </button>
                </li>
                {(categories ?? []).map((cat) => (
                  <li key={cat.id}>
                    <button
                      onClick={() => updateParam('categoria', cat.slug)}
                      className={`text-sm ${categorySlug === cat.slug ? 'font-semibold text-bronze' : 'text-olive-900/80 hover:text-bronze'}`}
                    >
                      {cat.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-olive-900/70">Precio máximo</h3>
              <input
                type="range"
                min={0}
                max={80000}
                step={1000}
                value={maxPrice || 80000}
                onChange={(e) => updateParam('precioMax', e.target.value === '80000' ? null : e.target.value)}
                className="w-full accent-bronze"
              />
              <p className="text-xs text-olive-900/60">
                {maxPrice > 0 ? `Hasta $${maxPrice.toLocaleString('es-AR')}` : 'Sin límite'}
              </p>
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => updateParam('stock', e.target.checked ? '1' : null)}
                className="accent-bronze"
              />
              Solo en stock
            </label>

            {(categorySlug || search || inStockOnly || maxPrice > 0) && (
              <button
                onClick={() => setSearchParams({})}
                className="flex items-center gap-1 text-xs text-olive-900/60 hover:text-bronze"
              >
                <X className="h-3 w-3" /> Limpiar filtros
              </button>
            )}
          </div>
        </aside>

        <div className="flex-1">
          <div className="mb-5 flex justify-end">
            <select
              value={sort}
              onChange={(e) => updateParam('orden', e.target.value)}
              className="rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2 text-sm outline-none focus:border-bronze"
            >
              {Object.entries(SORT_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <p className="py-20 text-center text-olive-900/50">Cargando productos...</p>
          ) : filtered.length === 0 ? (
            <p className="py-20 text-center text-olive-900/50">No encontramos productos con esos filtros.</p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
