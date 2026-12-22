import { motion } from 'framer-motion'
import { useSiteConfigStore } from '@/store/siteConfigStore'
import { buildWhatsAppUrl } from '@/utils/whatsapp'

export function WhatsAppFloatButton() {
  const config = useSiteConfigStore((s) => s.config)

  if (!config.whatsappNumber) return null

  const url = buildWhatsAppUrl(config.whatsappNumber, '¡Hola Yaré! 🧉 Quería hacer una consulta.')

  return (
    <motion.a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chatear por WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-softer transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bronze sm:bottom-6 sm:right-6"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, delay: 0.5 }}
    >
      <svg viewBox="0 0 32 32" className="h-7 w-7" fill="currentColor" aria-hidden="true">
        <path d="M16.004 2.667c-7.363 0-13.333 5.97-13.333 13.333 0 2.35.615 4.624 1.782 6.63L2.667 29.333l6.87-1.802a13.26 13.26 0 0 0 6.467 1.646h.006c7.362 0 13.333-5.97 13.333-13.333S23.366 2.667 16.004 2.667Zm0 24.4a11.03 11.03 0 0 1-5.626-1.54l-.403-.24-4.077 1.07 1.088-3.974-.263-.408a11.02 11.02 0 0 1-1.69-5.875c0-6.101 4.966-11.067 11.075-11.067 2.96 0 5.742 1.153 7.833 3.247a11 11 0 0 1 3.242 7.827c0 6.102-4.966 11.068-11.075 11.068Zm6.07-8.29c-.333-.167-1.964-.969-2.27-1.08-.305-.111-.527-.167-.75.167-.222.333-.86 1.08-1.054 1.303-.194.222-.389.25-.722.083-.333-.167-1.405-.518-2.676-1.65-.989-.883-1.658-1.973-1.852-2.306-.194-.333-.02-.513.146-.679.15-.149.333-.389.5-.584.167-.194.222-.333.333-.555.111-.223.056-.417-.028-.584-.083-.167-.75-1.806-1.028-2.474-.27-.65-.545-.563-.75-.573a14.4 14.4 0 0 0-.639-.012c-.222 0-.583.083-.888.417-.306.333-1.167 1.14-1.167 2.78s1.195 3.225 1.361 3.448c.167.222 2.352 3.593 5.698 5.038.796.344 1.417.55 1.901.703.799.254 1.526.218 2.101.132.641-.096 1.964-.803 2.241-1.58.278-.775.278-1.44.195-1.58-.083-.138-.305-.222-.639-.389Z" />
      </svg>
    </motion.a>
  )
}
