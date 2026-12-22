import type { ReactNode } from 'react'

interface BadgeProps {
  children: ReactNode
  tone?: 'bronze' | 'olive' | 'danger'
}

const tones: Record<NonNullable<BadgeProps['tone']>, string> = {
  bronze: 'bg-bronze/15 text-bronze border-bronze/30',
  olive: 'bg-olive-900/10 text-olive-900 border-olive-900/20',
  danger: 'bg-red-50 text-red-700 border-red-200',
}

export function Badge({ children, tone = 'olive' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  )
}
