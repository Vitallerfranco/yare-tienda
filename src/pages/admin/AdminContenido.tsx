import { useEffect, useState } from 'react'
import { Plus, Save, Trash2 } from 'lucide-react'
import { useAsyncData } from '@/hooks/useAsyncData'
import {
  getSiteConfig, updateSiteConfig,
  getTestimonials, createTestimonial, updateTestimonial, deleteTestimonial,
  getFaqs, createFaq, updateFaq, deleteFaq,
} from '@/lib/firebase/content'
import { uploadSiteImage } from '@/lib/firebase/storage'
import { ImageUploadField } from '@/admin/components/ImageUploadField'
import { Button } from '@/components/ui/Button'
import { useSiteConfigStore } from '@/store/siteConfigStore'
import type { SiteConfig, Testimonial, FaqItem } from '@/types'

export default function AdminContenido() {
  const { data: remoteConfig } = useAsyncData(getSiteConfig, [])
  const { data: remoteTestimonials } = useAsyncData(getTestimonials, [])
  const { data: remoteFaqs } = useAsyncData(getFaqs, [])
  const setGlobalConfig = useSiteConfigStore((s) => s.setConfig)

  const [config, setConfig] = useState<SiteConfig | null>(null)
  const [testimonials, setTestimonials] = useState<Testimonial[] | null>(null)
  const [faqs, setFaqs] = useState<FaqItem[] | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => { if (remoteConfig) setConfig(remoteConfig) }, [remoteConfig])
  useEffect(() => { if (remoteTestimonials) setTestimonials(remoteTestimonials) }, [remoteTestimonials])
  useEffect(() => { if (remoteFaqs) setFaqs(remoteFaqs) }, [remoteFaqs])

  async function handleSaveConfig() {
    if (!config) return
    setSaving(true)
    try {
      await updateSiteConfig(config)
      setGlobalConfig(config)
    } catch {
      alert('No se pudo guardar. Revisá que Firebase esté configurado.')
    } finally {
      setSaving(false)
    }
  }

  async function handleAddTestimonial() {
    const t = { name: '', text: '', rating: 5, order: (testimonials ?? []).length }
    try {
      const id = await createTestimonial(t)
      setTestimonials([...(testimonials ?? []), { id, ...t }])
    } catch {
      alert('No se pudo crear. Revisá que Firebase esté configurado.')
    }
  }

  function patchTestimonial(id: string, patch: Partial<Testimonial>) {
    setTestimonials((prev) => (prev ?? []).map((t) => (t.id === id ? { ...t, ...patch } : t)))
    updateTestimonial(id, patch).catch(() => {})
  }

  async function removeTestimonial(id: string) {
    setTestimonials((prev) => (prev ?? []).filter((t) => t.id !== id))
    try {
      await deleteTestimonial(id)
    } catch {
      /* noop en modo demo */
    }
  }

  async function handleAddFaq() {
    const f = { question: '', answer: '', order: (faqs ?? []).length }
    try {
      const id = await createFaq(f)
      setFaqs([...(faqs ?? []), { id, ...f }])
    } catch {
      alert('No se pudo crear. Revisá que Firebase esté configurado.')
    }
  }

  function patchFaq(id: string, patch: Partial<FaqItem>) {
    setFaqs((prev) => (prev ?? []).map((f) => (f.id === id ? { ...f, ...patch } : f)))
    updateFaq(id, patch).catch(() => {})
  }

  async function removeFaq(id: string) {
    setFaqs((prev) => (prev ?? []).filter((f) => f.id !== id))
    try {
      await deleteFaq(id)
    } catch {
      /* noop en modo demo */
    }
  }

  if (!config) return <p className="text-olive-900/50">Cargando...</p>

  return (
    <div className="max-w-3xl space-y-10">
      <div>
        <div className="flex items-center justify-between">
          <h1 className="font-serif text-3xl">Contenido del sitio</h1>
          <Button onClick={handleSaveConfig} disabled={saving}>
            <Save className="h-4 w-4" /> {saving ? 'Guardando...' : 'Guardar'}
          </Button>
        </div>
      </div>

      <section className="rounded-xl bg-cream p-5 shadow-softer">
        <h2 className="font-serif text-xl">Hero</h2>
        <div className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Título</label>
            <input
              value={config.heroTitle}
              onChange={(e) => setConfig({ ...config, heroTitle: e.target.value })}
              className="w-full rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2 outline-none focus:border-bronze"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Claim</label>
            <input
              value={config.heroClaim}
              onChange={(e) => setConfig({ ...config, heroClaim: e.target.value })}
              className="w-full rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2 outline-none focus:border-bronze"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Texto del botón</label>
            <input
              value={config.heroCtaText}
              onChange={(e) => setConfig({ ...config, heroCtaText: e.target.value })}
              className="w-full rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2 outline-none focus:border-bronze"
            />
          </div>
        </div>
      </section>

      <section className="rounded-xl bg-cream p-5 shadow-softer">
        <h2 className="font-serif text-xl">Sobre Yaré</h2>
        <div className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Título</label>
            <input
              value={config.aboutTitle}
              onChange={(e) => setConfig({ ...config, aboutTitle: e.target.value })}
              className="w-full rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2 outline-none focus:border-bronze"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Texto</label>
            <textarea
              rows={4}
              value={config.aboutText}
              onChange={(e) => setConfig({ ...config, aboutText: e.target.value })}
              className="w-full rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2 outline-none focus:border-bronze"
            />
          </div>
          <ImageUploadField
            label="Imagen"
            value={config.aboutImage}
            onChange={(url) => setConfig({ ...config, aboutImage: url })}
            upload={(file) => uploadSiteImage(file, 'about')}
          />
        </div>
      </section>

      <section className="rounded-xl bg-cream p-5 shadow-softer">
        <h2 className="font-serif text-xl">Envíos</h2>
        <textarea
          rows={3}
          value={config.shippingText}
          onChange={(e) => setConfig({ ...config, shippingText: e.target.value })}
          className="mt-3 w-full rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2 outline-none focus:border-bronze"
        />
      </section>

      <section className="rounded-xl bg-cream p-5 shadow-softer">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl">Testimonios</h2>
          <button onClick={handleAddTestimonial} className="flex items-center gap-1 text-sm text-bronze">
            <Plus className="h-3.5 w-3.5" /> Agregar
          </button>
        </div>
        <div className="mt-4 space-y-4">
          {(testimonials ?? []).map((t) => (
            <div key={t.id} className="rounded-lg border border-olive-900/10 p-3">
              <div className="flex gap-2">
                <input
                  placeholder="Nombre"
                  defaultValue={t.name}
                  onBlur={(e) => patchTestimonial(t.id, { name: e.target.value })}
                  className="flex-1 rounded-lg border border-olive-900/20 bg-white/50 px-2 py-1.5 text-sm outline-none focus:border-bronze"
                />
                <select
                  defaultValue={t.rating}
                  onChange={(e) => patchTestimonial(t.id, { rating: Number(e.target.value) })}
                  className="rounded-lg border border-olive-900/20 bg-white/50 px-2 py-1.5 text-sm"
                >
                  {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} ★</option>)}
                </select>
                <button onClick={() => removeTestimonial(t.id)} className="p-1.5 text-olive-900/50 hover:text-red-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <textarea
                rows={2}
                placeholder="Texto del testimonio"
                defaultValue={t.text}
                onBlur={(e) => patchTestimonial(t.id, { text: e.target.value })}
                className="mt-2 w-full rounded-lg border border-olive-900/20 bg-white/50 px-2 py-1.5 text-sm outline-none focus:border-bronze"
              />
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl bg-cream p-5 shadow-softer">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl">Preguntas frecuentes</h2>
          <button onClick={handleAddFaq} className="flex items-center gap-1 text-sm text-bronze">
            <Plus className="h-3.5 w-3.5" /> Agregar
          </button>
        </div>
        <div className="mt-4 space-y-4">
          {(faqs ?? []).map((f) => (
            <div key={f.id} className="rounded-lg border border-olive-900/10 p-3">
              <div className="flex gap-2">
                <input
                  placeholder="Pregunta"
                  defaultValue={f.question}
                  onBlur={(e) => patchFaq(f.id, { question: e.target.value })}
                  className="flex-1 rounded-lg border border-olive-900/20 bg-white/50 px-2 py-1.5 text-sm outline-none focus:border-bronze"
                />
                <button onClick={() => removeFaq(f.id)} className="p-1.5 text-olive-900/50 hover:text-red-600">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <textarea
                rows={2}
                placeholder="Respuesta"
                defaultValue={f.answer}
                onBlur={(e) => patchFaq(f.id, { answer: e.target.value })}
                className="mt-2 w-full rounded-lg border border-olive-900/20 bg-white/50 px-2 py-1.5 text-sm outline-none focus:border-bronze"
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
