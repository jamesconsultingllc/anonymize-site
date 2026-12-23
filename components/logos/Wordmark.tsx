import type { CSSProperties } from 'react'

interface WordmarkProps {
  className?: string
  color?: string
  style?: CSSProperties
  variant?: 'default' | 'light'
}

const letterFill = { default: '#0B1B2B', light: '#E8ECF1' } as const
const barFill = '#1F8A57'

/**
 * The outlined "nonymize" lettering from public/anonymize-horizontal-*.svg (Inter Tight Bold,
 * converted to paths so it renders the same without the font). Keep in step with those files.
 */
const lettering =
  'M29.23 21.17V30H25V14.71H29.16V17.44H29.31Q29.83 16.08 30.97 15.3Q32.1 14.52 33.81 14.52Q35.39 14.52 36.58 15.22Q37.76 15.92 38.42 17.2Q39.07 18.49 39.07 20.28V30H34.85V21.03Q34.85 19.64 34.12 18.84Q33.4 18.04 32.13 18.04Q31.28 18.04 30.62 18.41Q29.97 18.79 29.6 19.49Q29.23 20.18 29.23 21.17ZM48.16 30.3Q45.85 30.3 44.16 29.31Q42.47 28.32 41.56 26.55Q40.65 24.78 40.65 22.43Q40.65 20.05 41.56 18.28Q42.47 16.51 44.16 15.51Q45.85 14.52 48.16 14.52Q50.48 14.52 52.17 15.51Q53.86 16.51 54.77 18.28Q55.68 20.05 55.68 22.43Q55.68 24.78 54.77 26.55Q53.86 28.32 52.17 29.31Q50.48 30.3 48.16 30.3ZM48.19 26.99Q49.24 26.99 49.95 26.4Q50.66 25.8 51.02 24.76Q51.38 23.72 51.38 22.4Q51.38 21.06 51.02 20.03Q50.66 19.01 49.95 18.42Q49.24 17.83 48.19 17.83Q47.12 17.83 46.4 18.42Q45.68 19.01 45.32 20.03Q44.96 21.06 44.96 22.4Q44.96 23.72 45.32 24.76Q45.68 25.8 46.4 26.4Q47.12 26.99 48.19 26.99ZM61.49 21.17V30H57.27V14.71H61.43V17.44H61.58Q62.1 16.08 63.23 15.3Q64.37 14.52 66.08 14.52Q67.66 14.52 68.84 15.22Q70.03 15.92 70.68 17.2Q71.34 18.49 71.34 20.28V30H67.11V21.03Q67.11 19.64 66.39 18.84Q65.66 18.04 64.39 18.04Q63.55 18.04 62.89 18.41Q62.23 18.79 61.86 19.49Q61.49 20.18 61.49 21.17ZM75.6 35.71Q74.79 35.73 74.09 35.61Q73.38 35.48 72.93 35.29L73.89 32.13L74.03 32.16Q75.09 32.47 75.85 32.3Q76.61 32.13 77.01 31.09L77.25 30.44L71.78 14.71H76.23L79.38 25.94H79.55L82.75 14.71H87.22L81.29 31.65Q80.86 32.88 80.13 33.8Q79.4 34.72 78.29 35.22Q77.18 35.71 75.6 35.71ZM88.21 30V14.71H92.22V17.44H92.41Q92.89 16.08 94.01 15.3Q95.13 14.52 96.67 14.52Q98.25 14.52 99.35 15.31Q100.45 16.1 100.82 17.44H100.98Q101.44 16.11 102.68 15.32Q103.91 14.52 105.57 14.52Q107.71 14.52 109.05 15.88Q110.4 17.23 110.4 19.72V30H106.16V20.57Q106.16 19.28 105.48 18.65Q104.81 18.02 103.8 18.02Q102.65 18.02 102 18.75Q101.35 19.49 101.35 20.68V30H97.25V20.46Q97.25 19.35 96.6 18.69Q95.96 18.02 94.92 18.02Q94.21 18.02 93.65 18.38Q93.09 18.73 92.76 19.36Q92.43 19.98 92.43 20.84V30ZM112.61 30V14.71H116.83V30ZM114.71 12.76Q113.77 12.76 113.1 12.13Q112.43 11.5 112.43 10.61Q112.43 9.72 113.1 9.1Q113.77 8.48 114.71 8.48Q115.67 8.48 116.34 9.1Q117.01 9.72 117.01 10.61Q117.01 11.5 116.34 12.13Q115.67 12.76 114.71 12.76ZM118.96 30V27.47L126.44 18.21V18.11H119.2V14.71H131.52V17.49L124.51 26.5V26.61H131.78V30ZM140.38 30.3Q138.02 30.3 136.32 29.34Q134.61 28.39 133.7 26.62Q132.79 24.85 132.79 22.43Q132.79 20.07 133.7 18.3Q134.61 16.52 136.27 15.52Q137.93 14.52 140.17 14.52Q141.69 14.52 143 15.01Q144.31 15.49 145.3 16.46Q146.28 17.42 146.83 18.88Q147.38 20.33 147.38 22.29V23.44H134.47V20.83H145.33L143.36 21.51Q143.36 20.35 143 19.49Q142.65 18.62 141.94 18.15Q141.24 17.68 140.2 17.68Q139.16 17.68 138.44 18.16Q137.72 18.64 137.34 19.46Q136.96 20.28 136.96 21.35V23.19Q136.96 24.44 137.4 25.32Q137.83 26.2 138.62 26.67Q139.41 27.14 140.43 27.14Q141.14 27.14 141.72 26.94Q142.29 26.73 142.71 26.34Q143.12 25.94 143.33 25.38L147.24 25.64Q146.95 27.05 146.04 28.09Q145.13 29.14 143.7 29.72Q142.26 30.3 140.38 30.3Z'

/**
 * Set --wordmark-size on the element or an ancestor to change the size (default 1.75rem); the header
 * uses 1.5rem on narrow screens so the lockup clears the controls. Do not set display here: callers
 * hide it with utility classes at some widths.
 * "Anonymize" as an outlined SVG lockup: the redacted A is the first letter, followed by the
 * outlined "nonymize". Size is in em (1em = 28 units of the 152 x 40 artwork), so it scales with
 * the surrounding font size and browser text-size settings. The negative block margins trim the
 * artwork's 40-unit height to a 28-unit (1em) layout box, with the baseline where live text put it.
 */
export function Wordmark({ className = '', color = '#0B1B2B', style, variant = 'default' }: WordmarkProps) {
  return (
    <svg
      role="img"
      aria-label="Anonymize"
      className={className}
      viewBox="0 0 152 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      focusable="false"
      style={{
        fontSize: 'var(--wordmark-size, 1.75rem)',
        width: '5.4286em',
        height: '1.4286em',
        marginBlock: '-0.2143em',
        overflow: 'visible',
        ...style,
      }}
    >
      <g transform="translate(0.775 9.840) scale(0.38769)">
        <path d="M21 0h14l21 52H43.5L28 13.5 12.5 52H0z" fill={letterFill[variant]} />
        <rect x="-2" y="29" width="60" height="10" rx="2.5" fill={barFill} />
      </g>
      <path d={lettering} fill={color} />
    </svg>
  )
}
