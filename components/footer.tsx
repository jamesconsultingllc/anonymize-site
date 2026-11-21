'use client'

import { Github, Mail } from 'lucide-react'
import { VerticalLockup } from '@/components/logos/VerticalLockup'
import { useTranslation } from 'react-i18next'

const productLinks = [
  { key: 'howItWorks', href: '/#how-it-works' },
  { key: 'faq', href: '/#faq' },
  { key: 'github', href: 'https://github.com/jamesconsultingllc/anonymize/tree/develop' },
]

const companyLinks = [
  { key: 'privacy', href: '/privacy' },
  {
    key: 'security',
    href: 'https://github.com/jamesconsultingllc/anonymize/blob/develop/SECURITY.md',
  },
  {
    key: 'license',
    href: 'https://github.com/jamesconsultingllc/anonymize/blob/develop/LICENSE',
  },
]

export function Footer() {
  const { t } = useTranslation()

  return (
    <footer className="py-16 px-4 sm:px-6 lg:px-8 bg-ink">
      <div className="mx-auto max-w-7xl space-y-12">
        <div className="grid md:grid-cols-4 gap-x-8 gap-y-12">
          <div className="md:col-span-2 flex items-start gap-10">
            <VerticalLockup variant="light" className="shrink-0" />
            <p className="text-sm leading-relaxed max-w-sm text-white/60">
              {t('footer.description')}
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-white">{t('footer.productHeading')}</h4>
            <ul className="space-y-2">
              {productLinks.map((link) => (
                <li key={link.key}>
                  <a href={link.href} className="text-sm text-white/60 hover:text-white transition-colors">
                    {t(`footer.links.${link.key}`)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-white">{t('footer.companyHeading')}</h4>
            <ul className="space-y-2">
              {companyLinks.map((link) => (
                <li key={link.key}>
                  <a href={link.href} className="text-sm text-white/60 hover:text-white transition-colors">
                    {t(`footer.links.${link.key}`)}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col md:flex-row justify-between items-center gap-4 border-t border-white/10">
          <p className="text-sm text-white/60">
            {t('footer.copyright')}
          </p>

          <div className="flex items-center gap-2">
            <a
              href="https://github.com/jamesconsultingllc/anonymize/tree/develop"
              aria-label={t('footer.links.github')}
              className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors"
            >
              <Github className="h-5 w-5" />
            </a>
            <a
              href="mailto:hello@anonymize.app"
              aria-label={t('footer.email')}
              className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors"
            >
              <Mail className="h-5 w-5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
