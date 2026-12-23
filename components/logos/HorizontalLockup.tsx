import type { CSSProperties } from 'react'

import { Wordmark } from './Wordmark'

interface HorizontalLockupProps {
  className?: string
  variant?: 'default' | 'light'
  wordmarkStyle?: CSSProperties
}

/** One-line "Anonymize" lockup: the redacted A is the first letter of the wordmark. */
export function HorizontalLockup({
  className = '',
  variant = 'default',
  wordmarkStyle,
}: HorizontalLockupProps) {
  const color = variant === 'light' ? '#E8ECF1' : '#0B1B2B'

  return <Wordmark color={color} variant={variant} className={className} style={wordmarkStyle} />
}
