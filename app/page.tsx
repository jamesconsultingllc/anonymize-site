import type { Metadata } from 'next'
import { Hero } from '@/components/hero'
import { Features } from '@/components/features'
import { HowItWorks } from '@/components/how-it-works'
import { TrustStrip } from '@/components/trust-strip'
import { FAQ } from '@/components/faq'
import { socialMetadata } from '@/lib/social-metadata'
import en from '@/messages/en.json'

export const metadata: Metadata = {
  title: en.metadata.home.title,
  description: en.metadata.home.description,
  ...socialMetadata({
    title: en.metadata.home.title,
    description: en.metadata.home.openGraphDescription,
    path: '/',
  }),
}

export default function Home() {
  return (
    <div className="min-h-screen">
      <Hero />
      <Features />
      <HowItWorks />
      <TrustStrip />
      <FAQ />
    </div>
  )
}
