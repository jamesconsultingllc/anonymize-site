'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'
import { chapters } from './chapters'

/** Links to every chapter, with the current chapter marked for assistive technology. */
export function ChapterNavigation({ current }: { current: string }) {
  const { t } = useTranslation()

  return (
    <nav aria-label={t('manual.chapterNavigation')} className="self-start rounded-xl border bg-card p-4">
      <p className="px-3 font-semibold">{t('manual.chaptersHeading')}</p>
      <ol className="mt-2">
        {chapters.map(({ slug }) => (
          <li key={slug}>
            <Link
              aria-current={current === slug ? 'page' : undefined}
              href={`/manual/${slug}`}
              className="flex min-h-11 items-center rounded-md px-3 text-muted-foreground hover:bg-muted hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:font-semibold aria-[current=page]:text-(--manual-accent) aria-[current=page]:underline aria-[current=page]:underline-offset-4"
            >
              {t(`manual.chapters.${slug}.title`)}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  )
}
