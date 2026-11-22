import type { Metadata, Viewport } from 'next'
import { Inter, Inter_Tight } from 'next/font/google'
import { ThemeProvider } from '@/components/theme-provider'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { LanguageProvider } from '@/components/language-provider'
import { LocalizedMetadata } from '@/components/localized-metadata'
import { SkipLink } from '@/components/skip-link'
import en from '@/messages/en.json'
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
  title: en.metadata.home.title,
  description: en.metadata.home.description,
  generator: 'Next.js',
  keywords: en.metadata.keywords.split(', '),
  authors: [{ name: 'James Consulting LLC' }],
  openGraph: {
    title: en.metadata.home.title,
    description: en.metadata.home.openGraphDescription,
    url: 'https://anonymize.app',
    siteName: 'Anonymize',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: en.metadata.home.title,
    description: en.metadata.home.openGraphDescription,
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
        <LanguageProvider>
          <LocalizedMetadata />
          <SkipLink />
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
        </LanguageProvider>
      </body>
    </html>
  )
}
