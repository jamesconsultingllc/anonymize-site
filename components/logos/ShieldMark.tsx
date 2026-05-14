import { useId } from 'react'

interface ShieldMarkProps {
  className?: string;
  variant?: 'default' | 'light' | 'mono';
}

export function ShieldMark({ className = '', variant = 'default' }: ShieldMarkProps) {
  const rawId = useId();
  const highlightId = `shield-highlight-${rawId.replace(/:/g, '')}`;
  const colors = {
    default: {
      shield: '#0B1B2B',
      document: '#FFFFFF',
      textLines: '#D9DEE5',
      redactionBar: '#3DD68C',
      redactionText: '#0B1B2B',
    },
    light: {
      shield: '#E8ECF1',
      document: '#1B2735',
      textLines: '#2A3744',
      redactionBar: '#3DD68C',
      redactionText: '#0B1B2B',
    },
    mono: {
      shield: '#0B1B2B',
      document: '#FFFFFF',
      textLines: '#0B1B2B',
      redactionBar: 'none',
      redactionText: '#0B1B2B',
    },
  };

  const c = colors[variant];

  return (
    <svg
      className={className}
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Shield */}
      <path
        d="M100 20L40 50V90C40 130 70 165 100 180C130 165 160 130 160 90V50L100 20Z"
        fill={c.shield}
      />
      {/* Shield highlight (subtle bevel) */}
      <path
        d="M100 20L45 48V90C45 128 73 160 100 175V20Z"
        fill={`url(#${highlightId})`}
        opacity={variant === 'light' ? '0.15' : '0.1'}
      />

      {/* Document body */}
      <rect x="70" y="60" width="60" height="80" rx="2" fill={c.document} />
      {/* Document fold */}
      <path d="M120 60L130 70V60H120Z" fill={c.document} opacity="0.7" />
      <path d="M120 60L130 70L120 70V60Z" fill={c.textLines} opacity="0.3" />

      {/* Text lines above redaction */}
      <line x1="80" y1="75" x2="110" y2="75" stroke={c.textLines} strokeWidth="2" strokeLinecap="round" />
      <line x1="80" y1="82" x2="115" y2="82" stroke={c.textLines} strokeWidth="2" strokeLinecap="round" />

      {/* Redaction bar */}
      {variant !== 'mono' ? (
        <rect x="70" y="95" width="60" height="20" rx="10" fill={c.redactionBar} />
      ) : (
        <rect x="70" y="95" width="60" height="20" rx="10" stroke={c.shield} strokeWidth="2" fill="none" />
      )}

      {/* Redacted text marks inside bar */}
      <line x1="80" y1="105" x2="95" y2="105" stroke={c.redactionText} strokeWidth="2.5" strokeLinecap="round" />
      <line x1="105" y1="105" x2="120" y2="105" stroke={c.redactionText} strokeWidth="2.5" strokeLinecap="round" />

      {/* Text lines below redaction */}
      <line x1="80" y1="125" x2="120" y2="125" stroke={c.textLines} strokeWidth="2" strokeLinecap="round" />
      <line x1="80" y1="132" x2="105" y2="132" stroke={c.textLines} strokeWidth="2" strokeLinecap="round" />

      <defs>
        <linearGradient id={highlightId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="white" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}
