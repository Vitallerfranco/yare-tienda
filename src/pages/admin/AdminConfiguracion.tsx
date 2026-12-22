import { useEffect, useState } from 'react'
import { Save } from 'lucide-react'
import { useAsyncData } from '@/hooks/useAsyncData'
import { getSiteConfig, updateSiteConfig } from '@/lib/firebase/content'
import { Button } from '@/components/ui/Button'
import { useSiteConfigStore } from '@/store/siteConfigStore'
import type { SiteConfig } from '@/types'

export default function AdminConfiguracion() {
  const { data: remote } = useAsyncData(getSiteConfig, [])
  const setGlobalConfig = useSiteConfigStore((s) => s.setConfig)
  const [config, setConfig] = useState<SiteConfig | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => { if (remote) setConfig(remote) }, [remote])

  async function handleSave() {
    if (!config) return
    setSaving(true)
    try {
      await updateSiteConfig(config)
      setGlobalConfig(config)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch {
      alert('No se pudo guardar. Revisá que Firebase esté configurado.')
    } finally {
      setSaving(false)
    }
  }

  if (!config) return <p className="text-olive-900/50">Cargando...</p>

  return (
    <div className="max-w-2xl">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl">Configuración</h1>
        <Button onClick={handleSave} disabled={saving}>
          <Save className="h-4 w-4" /> {saving ? 'Guardando...' : saved ? 'Guardado ✓' : 'Guardar'}
        </Button>
      </div>

      <div className="mt-6 space-y-6">
        <section className="rounded-xl bg-cream p-5 shadow-softer">
          <h2 className="font-serif text-lg">Contacto</h2>
          <div className="mt-3 space-y-3">
            <div>
              <label className="mb-1 block text-sm font-medium">Número de WhatsApp (con código de país)</label>
              <input
                value={config.whatsappNumber}
                onChange={(e) => setConfig({ ...config, whatsappNumber: e.target.value })}
                placeholder="5491112345678"
                className="w-full rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2 outline-none focus:border-bronze"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Email de contacto</label>
              <input
                type="email"
                value={config.contactEmail}
                onChange={(e) => setConfig({ ...config, contactEmail: e.target.value })}
                className="w-full rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2 outline-none focus:border-bronze"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium">Instagram</label>
                <input
                  value={config.instagramUrl}
                  onChange={(e) => setConfig({ ...config, instagramUrl: e.target.value })}
                  className="w-full rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2 outline-none focus:border-bronze"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">TikTok</label>
                <input
                  value={config.tiktokUrl}
                  onChange={(e) => setConfig({ ...config, tiktokUrl: e.target.value })}
                  className="w-full rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2 outline-none focus:border-bronze"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-xl bg-cream p-5 shadow-softer">
          <h2 className="font-serif text-lg">Mayorista</h2>
          <div className="mt-3">
            <label className="mb-1 block text-sm font-medium">Cantidad mínima para precio mayorista</label>
            <input
              type="number"
              value={config.wholesaleThreshold}
              onChange={(e) => setConfig({ ...config, wholesaleThreshold: Number(e.target.value) })}
              className="w-32 rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2 outline-none focus:border-bronze"
            />
          </div>
        </section>

        <section className="rounded-xl bg-cream p-5 shadow-softer">
          <h2 className="font-serif text-lg">Cartel de aviso</h2>
          <label className="mt-3 flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={config.announcementBanner.enabled}
              onChange={(e) => setConfig({ ...config, announcementBanner: { ...config.announcementBanner, enabled: e.target.checked } })}
              className="accent-bronze"
            />
            Mostrar cartel en todo el sitio
          </label>
          <input
            value={config.announcementBanner.text}
            onChange={(e) => setConfig({ ...config, announcementBanner: { ...config.announcementBanner, text: e.target.value } })}
            placeholder="Ej: Envío gratis en compras +$50.000"
            className="mt-2 w-full rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2 outline-none focus:border-bronze"
          />
        </section>

        <section className="rounded-xl bg-cream p-5 shadow-softer">
          <h2 className="font-serif text-lg">Tienda en pausa</h2>
          <label className="mt-3 flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={config.storePaused.enabled}
              onChange={(e) => setConfig({ ...config, storePaused: { ...config.storePaused, enabled: e.target.checked } })}
              className="accent-bronze"
            />
            Activar modo pausa (oculta el catálogo)
          </label>
          <input
            value={config.storePaused.message}
            onChange={(e) => setConfig({ ...config, storePaused: { ...config.storePaused, message: e.target.value } })}
            className="mt-2 w-full rounded-lg border border-olive-900/20 bg-white/50 px-3 py-2 outline-none focus:border-bronze"
          />
        </section>
      </div>
    </div>
  )
}
