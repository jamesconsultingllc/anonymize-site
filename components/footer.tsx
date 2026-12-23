'use client'

import { Mail } from 'lucide-react'
import Link from 'next/link'
import { HorizontalLockup } from '@/components/logos/HorizontalLockup'
import { useTranslation } from 'react-i18next'

const productLinks = [
  { key: 'howItWorks', href: '/#how-it-works' },
  { key: 'faq', href: '/#faq' },
  { key: 'manual', href: '/manual' },
]

const companyLinks = [
  { key: 'privacy', href: '/privacy' },
]

export function Footer() {
  const { t } = useTranslation()

  return (
    <footer className="py-16 px-4 sm:px-6 lg:px-8 bg-ink">
      <div className="mx-auto max-w-7xl space-y-12">
        <div className="grid md:grid-cols-4 gap-x-8 gap-y-12">
          <div className="md:col-span-2 flex flex-col min-[500px]:flex-row items-start gap-10">
            <HorizontalLockup variant="light" className="shrink-0" />
            <p className="text-sm leading-relaxed max-w-sm text-white/90">
              {t('footer.description')}
            </p>
          </div>

          <div>
            <h2 className="font-semibold mb-4 text-white">{t('footer.productHeading')}</h2>
            <ul className="space-y-2">
              {productLinks.map((link) => (
                <li key={link.key}>
                  <Link href={link.href} className="inline-flex min-h-11 items-center text-sm text-white/90 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal">
                    {t(`footer.links.${link.key}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-semibold mb-4 text-white">{t('footer.companyHeading')}</h2>
            <ul className="space-y-2">
              {companyLinks.map((link) => (
                <li key={link.key}>
                  <Link href={link.href} className="inline-flex min-h-11 items-center text-sm text-white/90 hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal">
                    {t(`footer.links.${link.key}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col md:flex-row justify-between items-center gap-4 border-t border-white/10">
          <p className="text-sm text-white/90">
            {t('footer.copyright')}
          </p>

          <div className="flex items-center gap-2">
            <a
              href="mailto:support@anonymizedesktop.com"
              aria-label={t('footer.email')}
              className="inline-flex size-11 items-center justify-center rounded-lg text-white/90 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal"
            >
              <Mail className="h-5 w-5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
