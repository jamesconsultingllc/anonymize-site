import { Hero } from '@/components/hero'
import { Features } from '@/components/features'
import { HowItWorks } from '@/components/how-it-works'
import { TrustStrip } from '@/components/trust-strip'
import { FAQ } from '@/components/faq'
import { Pricing } from '@/components/pricing'

export default function Home() {
  return (
    <main className="min-h-screen">
      <Hero />
      <Features />
      <HowItWorks />
      <TrustStrip />
      <FAQ />
      <Pricing />
    </main>
  )
}
