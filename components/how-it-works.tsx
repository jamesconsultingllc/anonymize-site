'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { Upload, Settings2, Download } from 'lucide-react'
import { useTranslation } from 'react-i18next'

const steps = [
  { key: 'file', icon: Upload },
  { key: 'options', icon: Settings2 },
  { key: 'save', icon: Download },
]

export function HowItWorks() {
  const { t } = useTranslation()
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
            {t('howItWorks.heading')}
          </h2>
        </motion.div>

        <div className="grid gap-8 md:grid-cols-3 md:gap-12">
          {steps.map((step, index) => (
            <motion.div
              key={step.key}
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
                  {index + 1}
                </div>
              </div>

              <h3 className="text-lg font-semibold text-foreground mb-2">
                {t(`howItWorks.steps.${step.key}.title`)}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground max-w-xs">
                {t(`howItWorks.steps.${step.key}.description`)}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
