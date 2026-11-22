'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { useTranslation } from 'react-i18next'
import { chapters } from '@/features/manual/chapters'

export function LocalizedMetadata() {
  const pathname = usePathname()
  const { t, i18n } = useTranslation()

  useEffect(() => {
    // Static 404 exports can hydrate with the app router's root pathname.
    const currentPath = window.location.pathname
    const home = currentPath === '/'
    const privacy = currentPath === '/privacy' || currentPath === '/privacy/'
    const manual = currentPath === '/manual' || currentPath === '/manual/'
    const chapter = chapters.find(({ slug }) => currentPath === `/manual/${slug}` || currentPath === `/manual/${slug}/`)
    if (!home && !privacy && !manual && !chapter) return

    const page = privacy ? 'privacy' : 'home'
    const title = chapter
      ? t('manual.chapterTitle', { chapter: t(`manual.chapters.${chapter.slug}.title`) })
      : manual ? t('manual.title') : t(`metadata.${page}.title`)
    const description = chapter
      ? t(`manual.chapters.${chapter.slug}.summary`)
      : manual ? t('manual.description') : t(`metadata.${page}.description`)
    const keywords = t('metadata.keywords')
    const socialDescription =
      page === 'privacy' || manual || chapter ? description : t('metadata.home.openGraphDescription')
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
