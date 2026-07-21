import { Hero } from '@/components/hero'
import { Features } from '@/components/features'
import { HowItWorks } from '@/components/how-it-works'
import { TrustStrip } from '@/components/trust-strip'
import { FAQ } from '@/components/faq'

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
