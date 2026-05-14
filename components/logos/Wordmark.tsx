import type { CSSProperties } from 'react'

interface WordmarkProps {
  className?: string
  color?: string
  style?: CSSProperties
}

export function Wordmark({ className = '', color = '#0B1B2B', style }: WordmarkProps) {
  return (
    <div
      className={className}
      style={{
        fontFamily: "'Inter Tight', system-ui, sans-serif",
        fontWeight: 700,
        letterSpacing: '-0.005em',
        color,
        fontSize: '1.75rem',
        lineHeight: 1,
        ...style,
      }}
    >
      Anonymize
    </div>
  )
}
