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
    const contents: [selector: string, content: string][] = [
      ['meta[name="description"]', description],
      ['meta[name="keywords"]', keywords],
      ['meta[property="og:title"]', title],
      ['meta[property="og:description"]', socialDescription],
      ['meta[property="og:locale"]', locale],
      ['meta[name="twitter:title"]', title],
      ['meta[name="twitter:description"]', socialDescription],
    ]

    // Writes only changed values, so the observer below settles after one pass.
    const apply = () => {
      for (const element of document.head.querySelectorAll('title')) {
        if (element.textContent !== title) element.textContent = title
      }
      for (const [selector, content] of contents) {
        for (const element of document.head.querySelectorAll(selector)) {
          if (element.getAttribute('content') !== content) element.setAttribute('content', content)
        }
      }
    }

    apply()
    // On client-side navigation, Next.js commits the new route's head tags after this effect runs.
    const observer = new MutationObserver(apply)
    observer.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
      attributeFilter: ['content'],
    })
    return () => observer.disconnect()
  }, [i18n.language, i18n.resolvedLanguage, pathname, t])

  return null
}
