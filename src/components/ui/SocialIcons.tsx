import type { SVGProps } from 'react'

// lucide-react dropped brand icons, so Instagram and TikTok are hand-drawn here.
export function InstagramIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  )
}

export function TikTokIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M16.6 5.82c-1.02-.97-1.65-2.26-1.65-3.82h-3.36v13.7a2.69 2.69 0 1 1-1.9-2.57v-3.41a6.03 6.03 0 1 0 5.27 5.99V9.18a7.3 7.3 0 0 0 4.14 1.28V7.13c-.83 0-1.75-.38-2.5-1.31z" />
    </svg>
  )
}
