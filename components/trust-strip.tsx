'use client'

import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Github } from 'lucide-react'

export function TrustStrip() {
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
              The engine is open-source under Apache-2.0. Audit the implementation
              and its documented limitations yourself.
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
                View on GitHub
              </a>
            </Button>
            <Badge
              variant="outline"
              className="border-white/20 text-white/80 font-normal"
            >
              Apache-2.0 licensed
            </Badge>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
