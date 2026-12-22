import { create } from 'zustand'
import { getSiteConfig } from '@/lib/firebase/content'
import { defaultSiteConfig } from '@/data/seed'
import type { SiteConfig } from '@/types'

interface SiteConfigState {
  config: SiteConfig
  loaded: boolean
  load: () => Promise<void>
  setConfig: (config: SiteConfig) => void
}

export const useSiteConfigStore = create<SiteConfigState>((set, get) => ({
  config: defaultSiteConfig,
  loaded: false,
  load: async () => {
    if (get().loaded) return
    const config = await getSiteConfig()
    set({ config, loaded: true })
  },
  setConfig: (config) => set({ config, loaded: true }),
}))
