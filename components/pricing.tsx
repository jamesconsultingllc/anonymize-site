'use client'

import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Check } from 'lucide-react'

const benefits = [
  'All updates for the current major version',
  'No subscription. Ever.',
  '3-machine license (move between your devices anytime)',
  'macOS, Windows & Linux',
  'Process unlimited files',
  '30-day refund window',
]

// TODO: replace with the real Lemon Squeezy checkout URL once the product is live.
// Until then we point at the pricing section itself so the CTA does not 404.
const BUY_URL = '#pricing'

export function Pricing() {
  return (
    <section id="pricing" className="py-20 sm:py-28 bg-ink">
      <div className="mx-auto max-w-md px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.3 }}
        >
          <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-sm p-8 shadow-2xl">
            <div className="text-center mb-8">
              <h2 className="font-[family-name:var(--font-inter-tight)] text-4xl sm:text-5xl font-bold text-white">
                $19
              </h2>
              <p className="text-white/60 mt-2 text-lg">
                One-time payment. Forever yours.
              </p>
            </div>
            
            <ul className="space-y-4 mb-8">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-3">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-signal/20 shrink-0 mt-0.5">
                    <Check className="h-3 w-3 text-signal" />
                  </div>
                  <span className="text-sm text-white/80">{benefit}</span>
                </li>
              ))}
            </ul>

            <Button
              asChild
              className="w-full rounded-full bg-signal text-ink hover:bg-signal-hover font-bold text-base h-12 shadow-lg shadow-signal/25"
            >
              <a href={BUY_URL}>Buy on Lemon Squeezy</a>
            </Button>

            <p className="text-center text-xs font-mono text-white/40 mt-4">
              Payment processed by Lemon Squeezy. We never see your card details.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
