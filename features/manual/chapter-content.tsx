'use client'

import Link from 'next/link'
import Markdown from 'react-markdown'
import rehypeSlug from 'rehype-slug'
import remarkGfm from 'remark-gfm'
import { useTranslation } from 'react-i18next'
import { ChapterNavigation } from './chapter-navigation'
import { chapters } from './chapters'

const spanishHeadingIds: Record<string, string> = {
  'chapter-primeros-pasos': 'chapter-get-started',
  'chapter-introducir-identidades': 'chapter-enter-identities',
  'chapter-guardar-los-cambios-deliberadamente': 'chapter-save-changes-deliberately',
  'chapter-carpeta-de-salida': 'chapter-output-folder',
  'chapter-modo-ocr': 'chapter-ocr-mode',
  'chapter-ia-local-opcional': 'chapter-optional-local-ai',
  'chapter-exportar-diagnósticos': 'chapter-export-diagnostics',
  'chapter-reintentar-un-trabajo-u-ordenar-el-historial': 'chapter-retry-a-job-or-tidy-history',
  'chapter-privacidad-y-limitaciones-actuales': 'chapter-privacy-and-current-limitations',
}

/** Renders a translated manual chapter without changing its route or anchors. */
export function ChapterContent({
  slug,
  english,
  spanish,
}: {
  slug: string
  english: string
  spanish: string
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
            skipHtml
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[[rehypeSlug, { prefix: 'chapter-' }]]}
            components={{
              h2: ({ node: _node, id, ...props }) => (
                <h2 {...props} id={id ? spanishHeadingIds[id] ?? id : undefined} />
              ),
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
