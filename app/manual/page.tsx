import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { chapters } from '@/features/manual/chapters'

const copy = {
  title: 'Desktop User Manual | Anonymize',
  description: 'Learn how to use the Anonymize Desktop preview.',
  badge: 'Anonymize Desktop',
  heading: 'User manual',
  introduction:
    'Learn how to set up a profile, run a job, and review your output in the current Desktop preview.',
  contents: 'Table of contents',
}

/** Search metadata for the manual index. */
export const metadata: Metadata = {
  title: copy.title,
  description: copy.description,
}

/** Desktop manual index. */
export default function ManualPage() {
  return (
    <div className="manual mx-auto w-full max-w-5xl px-4 pt-32 pb-20 sm:px-6 lg:px-8">
      <Badge variant="outline">{copy.badge}</Badge>
      <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-balance sm:text-5xl">
        {copy.heading}
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
        {copy.introduction}
      </p>
      <nav aria-labelledby="manual-contents" className="mt-10">
        <h2 id="manual-contents" className="text-2xl font-semibold">{copy.contents}</h2>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2">
          {chapters.map(({ slug, title, summary }, index) => (
            <li key={slug}>
              <Link
                href={`/manual/${slug}`}
                className="group flex h-full gap-3 rounded-xl border bg-card p-4 text-card-foreground transition-colors hover:border-(--manual-accent)"
              >
                <span aria-hidden="true" className="shrink-0 font-mono text-muted-foreground">
                  {new Intl.NumberFormat('en').format(index + 1)}.
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold group-hover:underline">{title}</h3>
                  <p className="mt-1 text-muted-foreground">{summary}</p>
                </div>
                <ArrowRight aria-hidden="true" className="size-5 shrink-0" />
              </Link>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  )
}
