import { useId } from 'react'

interface RedactedAMarkProps {
  className?: string
  variant?: 'default' | 'light' | 'mono'
  /** Hide from assistive tech when the surrounding link or text already names the brand. */
  decorative?: boolean
  /** Crop to the letter's own box (60 x 52) so it can sit inline in the wordmark. */
  tight?: boolean
}

const letterFill = { default: '#0B1B2B', light: '#E8ECF1', mono: '#0B1B2B' } as const
const barFill = { default: '#1F8A57', light: '#1F8A57', mono: '#0B1B2B' } as const

/** The redacted A: a capital A with a green redaction bar across it. */
export function RedactedAMark({
  className = '',
  variant = 'default',
  decorative = true,
  tight = false,
}: RedactedAMarkProps) {
  const maskId = `redacted-a-gap-${useId().replace(/:/g, '')}`
  const isMono = variant === 'mono'

  return (
    <svg
      className={className}
      viewBox={tight ? '-2 0 60 52' : '-4 -6 64 64'}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : 'Anonymize'}
      aria-hidden={decorative ? true : undefined}
      focusable="false"
    >
      {isMono && (
        <defs>
          <mask id={maskId}>
            <rect x="-4" y="-6" width="64" height="64" fill="#fff" />
            <rect x="-4" y="26.5" width="64" height="15" fill="#000" />
          </mask>
        </defs>
      )}
      <path
        d="M21 0h14l21 52H43.5L28 13.5 12.5 52H0z"
        fill={letterFill[variant]}
        mask={isMono ? `url(#${maskId})` : undefined}
      />
      <rect x="-2" y="29" width="60" height="10" rx="2.5" fill={barFill[variant]} />
    </svg>
  )
}
