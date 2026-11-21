'use client'

import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Github } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export function TrustStrip() {
  const { t } = useTranslation()

  return (
    <section className="bg-ink py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.2 }}
          className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between"
        >
          <div className="flex-1">
            <p className="text-base leading-relaxed text-white max-w-xl">
              {t('trustStrip.description')}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <Button
              asChild
              variant="outline"
              className="bg-transparent border-white/20 text-white hover:bg-white/10 hover:text-white"
            >
              <a
                href="https://github.com/jamesconsultingllc/anonymize/tree/develop"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2"
              >
                <Github className="h-4 w-4" />
                {t('trustStrip.github')}
              </a>
            </Button>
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
