import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Markdown from 'react-markdown'
import rehypeSlug from 'rehype-slug'
import remarkGfm from 'remark-gfm'
import { ChapterNavigation } from '@/features/manual/chapter-navigation'
import { chapters } from '@/features/manual/chapters'

type Props = { params: Promise<{ slug: string }> }

const copy = {
  home: 'Manual home',
  table: 'Reference table',
  navigation: 'Adjacent chapters',
  previous: 'Previous chapter',
  next: 'Next chapter',
  title: '{chapter} | Anonymize Desktop User Manual',
}

/** Only listed chapters are part of the static export. */
export const dynamicParams = false

/** Enumerates manual pages for Next.js static export. */
export function generateStaticParams() {
  return chapters.map(({ slug }) => ({ slug }))
}

/** Uses the chapter title and summary as route-specific metadata. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const chapter = chapters.find((entry) => entry.slug === slug)
  if (!chapter) notFound()

  return {
    title: copy.title.replace('{chapter}', chapter.title),
    description: chapter.summary,
  }
}

/** Renders a chapter from its Markdown source at build time. */
export default async function ManualChapterPage({ params }: Props) {
  const { slug } = await params
  const index = chapters.findIndex((entry) => entry.slug === slug)
  const chapter = chapters[index]
  if (!chapter) notFound()

  const body = await readFile(
    join(process.cwd(), 'features', 'manual', 'content', `${chapter.slug}.md`),
    'utf8',
  )
  const previous = chapters[index - 1]
  const next = chapters[index + 1]

  return (
    <div className="manual mx-auto grid w-full max-w-5xl gap-10 px-4 pt-32 pb-20 sm:px-6 md:grid-cols-[minmax(0,1fr)_14rem] lg:px-8">
      <article className="min-w-0">
        <Link href="/manual" className="inline-flex min-h-11 items-center underline underline-offset-4">
          {copy.home}
        </Link>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-balance">{chapter.title}</h1>
        <div className="manual-content mt-6 text-base leading-relaxed">
          <Markdown
            skipHtml
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[[rehypeSlug, { prefix: 'chapter-' }]]}
            components={{
              table: ({ children }) => (
                <div
                  role="region"
                  aria-label={copy.table}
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
        <nav aria-label={copy.navigation} className="mt-10 grid gap-3 border-t pt-6 sm:grid-cols-2">
          {previous && (
            <Link href={`/manual/${previous.slug}`} className="rounded-lg border bg-card p-4 hover:border-(--manual-accent)">
              <span className="block text-sm text-muted-foreground">{copy.previous}</span>
              <span className="font-semibold">{previous.title}</span>
            </Link>
          )}
          {next && (
            <Link href={`/manual/${next.slug}`} className="rounded-lg border bg-card p-4 hover:border-(--manual-accent) sm:col-start-2">
              <span className="block text-sm text-muted-foreground">{copy.next}</span>
              <span className="font-semibold">{next.title}</span>
            </Link>
          )}
        </nav>
      </article>
      <ChapterNavigation current={chapter.slug} />
    </div>
  )
}
