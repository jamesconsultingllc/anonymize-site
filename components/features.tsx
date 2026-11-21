'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { ShieldCheck, HardDrive, FileText } from 'lucide-react'

const features = [
  {
    icon: ShieldCheck,
    title: 'Rewrites matched text.',
    description:
      'Matched PDF glyphs are removed and replacement text is written into a new file. Verify and inspect every result.',
  },
  {
    icon: HardDrive,
    title: 'Stays on your computer.',
    description:
      "Document processing stays local. We can't see your files because we never get them.",
  },
  {
    icon: FileText,
    title: 'PDF & plain text.',
    description:
      'Process text PDFs and plain-text exports. Optional local OCR can analyze scanned pages but may miss content.',
  },
]

export function Features() {
  const reduceMotion = useReducedMotion()
  return (
    <section id="features" className="py-20 sm:py-28 bg-background">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: reduceMotion ? 0 : 0.3 }}
          className="text-center mb-12"
        >
          <h2 className="font-[family-name:var(--font-inter-tight)] text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Why Anonymize?
          </h2>
        </motion.div>
        
        <div className="grid gap-8 md:grid-cols-3">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: reduceMotion ? 0 : 0.3, delay: reduceMotion ? 0 : index * 0.1 }}
              className="text-center"
            >
              <div className="flex flex-col items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-signal/10 border border-signal/20">
                  <feature.icon className="h-7 w-7 text-signal" />
                </div>
                <h3 className="text-lg font-semibold leading-6 text-foreground">
                  {feature.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground max-w-xs">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
