'use client'

import { Header } from '@/components/header'
import { Hero } from '@/components/hero'
import { Features } from '@/components/features'
import { HowItWorks } from '@/components/how-it-works'
import { TrustStrip } from '@/components/trust-strip'
import { FAQ } from '@/components/faq'
import { Pricing } from '@/components/pricing'
import { Footer } from '@/components/footer'

export default function Home() {
  return (
    <main className="min-h-screen">
      <Header />
      <Hero />
      <Features />
      <HowItWorks />
      <TrustStrip />
      <FAQ />
      <Pricing />
      <Footer />
    </main>
  )
}
