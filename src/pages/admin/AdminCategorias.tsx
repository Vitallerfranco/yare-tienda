import { useState } from 'react'
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react'
import { useAsyncData } from '@/hooks/useAsyncData'
import { getCategories, createCategory, updateCategory, deleteCategory, reorderCategories } from '@/lib/firebase/categories'
import { uploadCategoryImage } from '@/lib/firebase/storage'
import { ImageUploadField } from '@/admin/components/ImageUploadField'
import { Button } from '@/components/ui/Button'
import { slugify } from '@/utils/format'
import type { Category } from '@/types'

export default function AdminCategorias() {
  const { data, loading } = useAsyncData(getCategories, [])
  const [categories, setCategories] = useState<Category[] | null>(null)
  const list = categories ?? data ?? []
  const [newName, setNewName] = useState('')

  function setList(next: Category[]) {
    setCategories(next)
  }

  async function handleAdd() {
    if (!newName.trim()) return
    const category = { slug: slugify(newName), name: newName.trim(), image: '', order: list.length }
    try {
      const id = await createCategory(category)
      setList([...list, { id, ...category }])
      setNewName('')
    } catch {
      alert('No se pudo crear. Revisá que Firebase esté configurado.')
    }
  }

  function handleNameInput(id: string, name: string) {
    setList(list.map((c) => (c.id === id ? { ...c, name, slug: slugify(name) } : c)))
  }

  async function handleRenameCommit(id: string, name: string) {
    try {
      await updateCategory(id, { name, slug: slugify(name) })
    } catch {
      /* noop in demo mode */
    }
  }

  async function handleImage(id: string, image: string) {
    setList(list.map((c) => (c.id === id ? { ...c, image } : c)))
    try {
      await updateCategory(id, { image })
    } catch {
      /* noop in demo mode */
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar esta categoría?')) return
    setList(list.filter((c) => c.id !== id))
    try {
      await deleteCategory(id)
    } catch {
      alert('No se pudo eliminar. Revisá que Firebase esté configurado.')
    }
  }

  async function move(index: number, dir: -1 | 1) {
    const target = index + dir
    if (target < 0 || target >= list.length) return
    const next = [...list]
    ;[next[index], next[target]] = [next[target], next[index]]
    setList(next)
    try {
      await reorderCategories(next)
    } catch {
      /* noop in demo mode */
    }
  }

  return (
    <div className="max-w-2xl">
      <h1 className="font-serif text-3xl">Categorías</h1>

      <div className="mt-6 flex gap-2">
        <input
          placeholder="Nueva categoría..."
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          className="flex-1 rounded-lg border border-olive-900/20 bg-cream px-3 py-2.5 outline-none focus:border-bronze"
        />
        <Button onClick={handleAdd}>
          <Plus className="h-4 w-4" /> Agregar
        </Button>
      </div>

      {loading && <p className="mt-6 text-olive-900/50">Cargando...</p>}

      <div className="mt-6 space-y-3">
        {list.map((category, i) => (
          <div key={category.id} className="flex items-center gap-4 rounded-xl bg-cream p-4 shadow-softer">
            <div className="flex flex-col">
              <button onClick={() => move(i, -1)} disabled={i === 0} className="text-olive-900/50 disabled:opacity-20 hover:text-bronze">
                <ArrowUp className="h-4 w-4" />
              </button>
              <button onClick={() => move(i, 1)} disabled={i === list.length - 1} className="text-olive-900/50 disabled:opacity-20 hover:text-bronze">
                <ArrowDown className="h-4 w-4" />
              </button>
            </div>

            <ImageUploadField value={category.image} onChange={(url) => handleImage(category.id, url)} upload={(file) => uploadCategoryImage(file, category.id)} />

            <input
              value={category.name}
              onChange={(e) => handleNameInput(category.id, e.target.value)}
              onBlur={(e) => handleRenameCommit(category.id, e.target.value)}
              className="flex-1 rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2 outline-none focus:border-bronze"
            />

            <button onClick={() => handleDelete(category.id)} className="p-2 text-olive-900/50 hover:text-red-600">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
