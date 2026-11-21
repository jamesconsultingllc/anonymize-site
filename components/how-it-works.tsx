'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { Upload, Settings2, Download } from 'lucide-react'

const steps = [
  {
    number: '1',
    icon: Upload,
    title: 'Drop a file.',
    description: 'Drag a PDF or supported plain-text file into Anonymize.',
  },
  {
    number: '2',
    icon: Settings2,
    title: 'Choose what to scrub.',
    description:
      'Names, addresses, account numbers, and entity categories — choose exact values or load a saved profile.',
  },
  {
    number: '3',
    icon: Download,
    title: 'Save the clean copy.',
    description:
      'The original stays untouched. The new file rewrites successfully matched sensitive text; inspect it before sharing.',
  },
]

export function HowItWorks() {
  const reduceMotion = useReducedMotion()
  return (
    <section id="how-it-works" className="py-20 sm:py-28 bg-muted/40 border-y border-border">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: reduceMotion ? 0 : 0.3 }}
          className="text-center mb-12"
        >
          <h2 className="font-[family-name:var(--font-inter-tight)] text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            How it works
          </h2>
        </motion.div>

        <div className="grid gap-8 md:grid-cols-3 md:gap-12">
          {steps.map((step, index) => (
            <motion.div
              key={step.number}
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: reduceMotion ? 0 : 0.3, delay: reduceMotion ? 0 : index * 0.1 }}
              className="relative flex flex-col items-center text-center"
            >
              {/* Connector line */}
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-10 left-[calc(50%+40px)] w-[calc(100%-80px)] h-px bg-border/50" />
              )}

              {/* Step number with icon */}
              <div className="relative mb-6">
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-card border border-border/50 shadow-lg">
                  <step.icon className="h-8 w-8 text-foreground" />
                </div>
                <div className="absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full bg-signal text-ink text-sm font-bold">
                  {step.number}
                </div>
              </div>

              <h3 className="text-lg font-semibold text-foreground mb-2">
                {step.title}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground max-w-xs">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
