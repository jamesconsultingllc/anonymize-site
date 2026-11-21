'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { Badge } from '@/components/ui/badge'

const copy = {
  description:
    'The engine is licensed under Apache-2.0. Detection is not guaranteed; review every processed file before sharing it.',
  license: 'Apache-2.0 licensed',
}

export function TrustStrip() {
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
              {copy.description}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <Badge
              variant="outline"
              className="border-white/20 text-white/80 font-normal"
            >
              {copy.license}
            </Badge>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
