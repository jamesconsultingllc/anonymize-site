import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ChapterContent, LegacyManualRedirect } from '@/features/manual/chapter-content'
import { chapters, legacyManualRoutes } from '@/features/manual/chapters'
import { socialMetadata } from '@/lib/social-metadata'

type Props = { params: Promise<{ slug: string }> }

const copy = {
  title: '{chapter} | Anonymize Desktop User Manual',
  legacyTitle: 'Manual section moved | Anonymize',
  legacyDescription: 'This manual section is available at its current location.',
}

/** Only listed chapters are part of the static export. */
export const dynamicParams = false

/** Enumerates manual pages for Next.js static export. */
export function generateStaticParams() {
  return [
    ...chapters.map(({ slug }) => ({ slug })),
    ...Object.keys(legacyManualRoutes).map((slug) => ({ slug })),
  ]
}

/** Uses the chapter title and summary as route-specific search and link-preview metadata. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const chapter = chapters.find((entry) => entry.slug === slug)
  if (!chapter) {
    const legacyRoute = legacyManualRoutes[slug]
    if (!legacyRoute) notFound()
    return {
      title: copy.legacyTitle,
      description: copy.legacyDescription,
      ...socialMetadata({ title: copy.legacyTitle, description: copy.legacyDescription, path: `/manual/${slug}` }),
    }
  }

  const title = copy.title.replace('{chapter}', chapter.title)
  return {
    title,
    description: chapter.summary,
    ...socialMetadata({ title, description: chapter.summary, path: `/manual/${chapter.slug}` }),
  }
}

/** Renders a chapter from its Markdown source at build time. */
export default async function ManualChapterPage({ params }: Props) {
  const { slug } = await params
  const chapter = chapters.find((entry) => entry.slug === slug)
  if (!chapter) {
    const legacyRoute = legacyManualRoutes[slug]
    if (!legacyRoute) notFound()
    return <LegacyManualRedirect route={legacyRoute} />
  }

  const [english, spanish] = await Promise.all([
    readFile(join(process.cwd(), 'features', 'manual', 'content', `${chapter.slug}.md`), 'utf8'),
    readFile(join(process.cwd(), 'features', 'manual', 'content', 'es', `${chapter.slug}.md`), 'utf8'),
  ])

  return <ChapterContent slug={chapter.slug} english={english} spanish={spanish} />
}
