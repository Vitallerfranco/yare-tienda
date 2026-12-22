import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { Header } from './Header'
import { Footer } from './Footer'
import { AnnouncementBanner } from './AnnouncementBanner'
import { WhatsAppFloatButton } from './WhatsAppFloatButton'
import { CartDrawer } from '@/components/cart/CartDrawer'
import { useSiteConfigStore } from '@/store/siteConfigStore'

export function Layout() {
  const load = useSiteConfigStore((s) => s.load)

  useEffect(() => {
    load()
  }, [load])

  return (
    <div className="flex min-h-screen flex-col">
      <AnnouncementBanner />
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <WhatsAppFloatButton />
    </div>
  )
}
