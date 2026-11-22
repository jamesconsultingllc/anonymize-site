'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { useTranslation } from 'react-i18next'

export function LocalizedMetadata() {
  const pathname = usePathname()
  const { t, i18n } = useTranslation()

  useEffect(() => {
    if (pathname.startsWith('/manual')) return

    const page = pathname === '/privacy' ? 'privacy' : 'home'
    const title = t(`metadata.${page}.title`)
    const description = t(`metadata.${page}.description`)
    const keywords = t('metadata.keywords')
    const socialDescription =
      page === 'privacy' ? description : t('metadata.home.openGraphDescription')
    const locale = i18n.resolvedLanguage === 'es' ? 'es_ES' : 'en_US'

    document.title = title
    document.querySelector('meta[name="description"]')?.setAttribute('content', description)
    document.querySelector('meta[name="keywords"]')?.setAttribute('content', keywords)
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title)
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', socialDescription)
    document.querySelector('meta[property="og:locale"]')?.setAttribute('content', locale)
    document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', title)
    document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', socialDescription)
  }, [i18n.language, i18n.resolvedLanguage, pathname, t])

  return null
}
