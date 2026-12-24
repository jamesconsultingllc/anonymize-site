'use client'

import { motion, useReducedMotion } from 'framer-motion'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Trans, useTranslation } from 'react-i18next'

const faqKeys = [
  'files',
  'redaction',
  'runtime',
  'comparison',
  'scans',
  'check',
]

export function FAQ() {
  const { t } = useTranslation()
  const reduceMotion = useReducedMotion()

  return (
    <section id="faq" className="py-20 sm:py-28 bg-background">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: reduceMotion ? 0 : 0.3 }}
          className="text-center mb-12"
        >
          <h2 className="font-[family-name:var(--font-inter-tight)] text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {t('faq.heading')}
          </h2>
        </motion.div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: reduceMotion ? 0 : 0.3, delay: reduceMotion ? 0 : 0.1 }}
        >
          <Accordion type="single" collapsible className="w-full">
            {faqKeys.map((key) => (
              <AccordionItem key={key} value={key} className="border-border/50">
                <AccordionTrigger className="text-left text-foreground hover:no-underline focus-visible:border-(--manual-accent) focus-visible:ring-(--manual-accent)">
                  {t(`faq.items.${key}.question`)}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed">
                  <Trans
                    i18nKey={`faq.items.${key}.answer`}
                    components={{
                      manualLink: (
                        <a
                          href="/manual#chapter-before-you-share-a-file"
                          className="underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--manual-accent)"
                        />
                      ),
                    }}
                  />
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  )
}
