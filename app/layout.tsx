import type { Metadata, Viewport } from 'next'
import { Inter, Inter_Tight } from 'next/font/google'
import { ThemeProvider } from '@/components/theme-provider'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const interTight = Inter_Tight({
  subsets: ['latin'],
  weight: ['700'],
  variable: '--font-inter-tight',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Anonymize — Truly private documents',
  description:
    'Anonymize physically removes your name, address, account numbers, and other personal information from PDFs, Word docs, and spreadsheets. Locally. No cloud. No recovery path.',
  generator: 'Next.js',
  keywords: [
    'redaction',
    'PDF redaction',
    'document privacy',
    'remove personal information',
    'GDPR',
    'data privacy',
    'secure documents',
  ],
  authors: [{ name: 'James Consulting LLC' }],
  openGraph: {
    title: 'Anonymize — Truly private documents',
    description:
      'Physically remove personal information from PDFs, Word docs, and spreadsheets. Locally. No cloud. No recovery path.',
    url: 'https://anonymize.app',
    siteName: 'Anonymize',
    images: [
      {
        url: '/og.png',
        width: 1200,
        height: 630,
        alt: 'Anonymize - Truly private documents',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Anonymize — Truly private documents',
    description:
      'Physically remove personal information from PDFs, Word docs, and spreadsheets. Locally. No cloud. No recovery path.',
    images: ['/og.png'],
  },
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F7F8FA' },
    { media: '(prefers-color-scheme: dark)', color: '#111A24' },
  ],
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${interTight.variable} bg-background`}
      suppressHydrationWarning
    >
      <body className="font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
