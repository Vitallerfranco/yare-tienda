import { useSiteConfigStore } from '@/store/siteConfigStore'

export function AnnouncementBanner() {
  const config = useSiteConfigStore((s) => s.config)

  if (!config.announcementBanner.enabled || !config.announcementBanner.text) return null

  return (
    <div className="bg-bronze py-2 text-center text-xs font-medium text-olive-950 sm:text-sm">
      {config.announcementBanner.text}
    </div>
  )
}
