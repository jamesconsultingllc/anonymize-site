'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import Markdown from 'react-markdown'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import { chapters } from './chapters'
import { manualMarkdownOptions } from './markdown'

/** Renders the manual index in the selected language. */
export function ManualIndex({ english, spanish }: { english: string; spanish: string }) {
  const { t, i18n } = useTranslation()

  return (
    <div className="manual mx-auto w-full max-w-5xl px-4 pt-32 pb-20 sm:px-6 lg:px-8">
      <Badge variant="outline">{t('manual.badge')}</Badge>
      <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-balance sm:text-5xl">
        {t('manual.heading')}
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
        {t('manual.introduction')}
      </p>
      <nav aria-labelledby="manual-contents" className="mt-10">
        <h2 id="manual-contents" className="text-2xl font-semibold">{t('manual.contents')}</h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2">
          {chapters.map(({ slug }, index) => (
            <li key={slug}>
              <Link
                href={`/manual/${slug}`}
                className="group flex h-full gap-3 rounded-xl border bg-card p-4 text-card-foreground transition-colors hover:border-(--manual-accent)"
              >
                <span aria-hidden="true" className="shrink-0 font-mono text-muted-foreground">
                  {new Intl.NumberFormat(i18n.resolvedLanguage).format(index + 1)}.
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold group-hover:underline">{t(`manual.chapters.${slug}.title`)}</h3>
                  <p className="mt-1 text-muted-foreground">{t(`manual.chapters.${slug}.summary`)}</p>
                </div>
                <ArrowRight aria-hidden="true" className="size-5 shrink-0" />
              </Link>
            </li>
          ))}
        </ol>
      </nav>
      <div className="manual-content mt-10 text-base leading-relaxed">
        <Markdown {...manualMarkdownOptions}>{i18n.resolvedLanguage === 'es' ? spanish : english}</Markdown>
      </div>
    </div>
  )
}
