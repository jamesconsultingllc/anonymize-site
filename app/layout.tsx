import type { Metadata, Viewport } from 'next'
import { Inter, Inter_Tight } from 'next/font/google'
import { ThemeProvider } from '@/components/theme-provider'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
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
  title: 'Anonymize Preview — Local document redaction',
  description:
    'Open-source preview for locally rewriting successfully matched personal information in PDFs and plain-text files. Not yet a production release.',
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
    title: 'Anonymize Preview — Local document redaction',
    description:
      'Open-source preview for local PDF and plain-text redaction. Not yet a production release.',
    url: 'https://anonymize.app',
    siteName: 'Anonymize',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Anonymize Preview — Local document redaction',
    description:
      'Open-source preview for local PDF and plain-text redaction. Not yet a production release.',
  },
  icons: {
    icon: {
      url: '/anonymize-mark-dark.svg',
      type: 'image/svg+xml',
      sizes: 'any',
    },
    apple: {
      url: '/anonymize-apple-icon.png',
      sizes: '180x180',
      type: 'image/png',
    },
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
      <body className="font-sans antialiased min-h-screen flex flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-md focus:bg-background focus:text-foreground focus:shadow-lg focus:outline focus:outline-2 focus:outline-ring"
        >
          Skip to main content
        </a>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Header />
          <main id="main-content" className="flex-1 flex flex-col">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  )
}
