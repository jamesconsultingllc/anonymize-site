'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { Badge } from '@/components/ui/badge'
import { useTranslation } from 'react-i18next'

export function TrustStrip() {
  const { t } = useTranslation()
  const reduceMotion = useReducedMotion()
  return (
    <section className="bg-ink py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: reduceMotion ? 0 : 0.2 }}
          className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between"
        >
          <div className="flex-1">
            <p className="text-base leading-relaxed text-white max-w-xl">
              {t('trustStrip.description')}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <Badge
              variant="outline"
              className="border-white/20 text-white/80 font-normal"
            >
              {t('trustStrip.license')}
            </Badge>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
