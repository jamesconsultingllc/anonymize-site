'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import Markdown from 'react-markdown'
import { useTranslation } from 'react-i18next'
import { ChapterNavigation } from './chapter-navigation'
import { chapters, type LegacyManualRoute } from './chapters'
import { manualMarkdownOptions } from './markdown'

/** Sends a retired chapter URL to its current location, with a usable no-script link. */
export function LegacyManualRedirect({ route }: { route: LegacyManualRoute }) {
  const { t } = useTranslation()

  useEffect(() => {
    const oldHash = window.location.hash.slice(1)
    window.location.replace(route.hashTargets?.[oldHash] ?? route.target)
  }, [route])

  return (
    <div className="manual mx-auto max-w-5xl px-4 pt-32 pb-20 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-bold tracking-tight text-balance">
        {t('manual.movedHeading')}
      </h1>
      <p className="mt-4 text-base leading-relaxed">{t('manual.movedDescription')}</p>
      <Link href={route.target} className="mt-4 inline-flex min-h-11 items-center underline underline-offset-4">
        {t('manual.movedLink')}
      </Link>
    </div>
  )
}

/** Renders a translated manual chapter without changing its route or anchors. */
export function ChapterContent({
  slug,
  english,
  spanish,
  imageDimensions,
}: {
  slug: string
  english: string
  spanish: string
  imageDimensions: Record<string, { width: number; height: number }>
}) {
  const { t, i18n } = useTranslation()
  const index = chapters.findIndex((chapter) => chapter.slug === slug)
  const previous = chapters[index - 1]
  const next = chapters[index + 1]
  const body = i18n.resolvedLanguage === 'es' ? spanish : english

  return (
    <div className="manual mx-auto grid w-full max-w-5xl gap-10 px-4 pt-32 pb-20 sm:px-6 md:grid-cols-[minmax(0,1fr)_14rem] lg:px-8">
      <article className="min-w-0">
        <Link href="/manual" className="inline-flex min-h-11 items-center underline underline-offset-4">
          {t('manual.home')}
        </Link>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-balance">
          {t(`manual.chapters.${slug}.title`)}
        </h1>
        <div className="manual-content mt-6 text-base leading-relaxed">
          <Markdown
            {...manualMarkdownOptions}
            components={{
              h1: ({ id }) => <span id={id} />,
              img: ({ node: _node, ...props }) => {
                const dimensions = typeof props.src === 'string' ? imageDimensions[props.src] : undefined
                if (!dimensions) throw new Error(`Missing manual image dimensions: ${props.src}`)
                return (
                  <img {...props} {...dimensions} loading="lazy" className={
                    typeof props.src === 'string' && /-(light|dark)\.png$/.test(props.src)
                      ? `manual-screenshot-${props.src.endsWith('-dark.png') ? 'dark' : 'light'}`
                      : undefined
                  } />
                )
              },
              table: ({ children }) => (
                <div
                  role="region"
                  aria-label={t('manual.table')}
                  tabIndex={0}
                  className="overflow-x-auto rounded-lg border"
                >
                  <table>{children}</table>
                </div>
              ),
            }}
          >
            {body}
          </Markdown>
        </div>
        <nav aria-label={t('manual.adjacentNavigation')} className="mt-10 grid gap-3 border-t pt-6 sm:grid-cols-2">
          {previous && (
            <Link href={`/manual/${previous.slug}`} className="rounded-lg border bg-card p-4 hover:border-(--manual-accent)">
              <span className="block text-sm text-muted-foreground">{t('manual.previous')}</span>
              <span className="font-semibold">{t(`manual.chapters.${previous.slug}.title`)}</span>
            </Link>
          )}
          {next && (
            <Link href={`/manual/${next.slug}`} className="rounded-lg border bg-card p-4 hover:border-(--manual-accent) sm:col-start-2">
              <span className="block text-sm text-muted-foreground">{t('manual.next')}</span>
              <span className="font-semibold">{t(`manual.chapters.${next.slug}.title`)}</span>
            </Link>
          )}
        </nav>
      </article>
      <ChapterNavigation current={slug} />
    </div>
  )
}
