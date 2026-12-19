import type { CSSProperties } from 'react'

import { RedactedAMark } from './RedactedAMark'

interface WordmarkProps {
  className?: string
  color?: string
  style?: CSSProperties
  variant?: 'default' | 'light'
}

/**
 * "Anonymize" in Inter Tight Bold with the redacted A as the first letter.
 * The A is 0.72em tall and sits on the text baseline, right before "nonymize".
 */
export function Wordmark({ className = '', color = '#0B1B2B', style, variant = 'default' }: WordmarkProps) {
  return (
    <div
      role="img"
      aria-label="Anonymize"
      className={className}
      style={{
        fontFamily: "var(--font-inter-tight), 'Inter Tight', system-ui, sans-serif",
        fontWeight: 700,
        letterSpacing: '-0.01em',
        color,
        fontSize: '1.75rem',
        lineHeight: 1,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      <span aria-hidden="true">
        <RedactedAMark
          variant={variant}
          tight
          className="inline-block h-[0.72em] w-[0.831em] align-baseline"
        />
        nonymize
      </span>
    </div>
  )
}
