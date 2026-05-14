import type { CSSProperties } from 'react'

import { ShieldMark } from './ShieldMark'
import { Wordmark } from './Wordmark'

interface HorizontalLockupProps {
  className?: string
  variant?: 'default' | 'light'
  shieldClassName?: string
  wordmarkClassName?: string
  wordmarkStyle?: CSSProperties
}

export function HorizontalLockup({
  className = '',
  variant = 'default',
  shieldClassName = 'h-10 w-10',
  wordmarkClassName = '',
  wordmarkStyle,
}: HorizontalLockupProps) {
  const wordmarkColor = variant === 'light' ? '#E8ECF1' : '#0B1B2B'

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <ShieldMark className={shieldClassName} variant={variant} />
      <Wordmark
        color={wordmarkColor}
        className={wordmarkClassName}
        style={wordmarkStyle}
      />
    </div>
  )
}
