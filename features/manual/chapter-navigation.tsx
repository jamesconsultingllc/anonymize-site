import Link from 'next/link'
import { chapters } from './chapters'

const copy = {
  label: 'Manual chapters',
  heading: 'Chapters',
}

/** Links to every chapter, with the current chapter marked for assistive technology. */
export function ChapterNavigation({ current }: { current: string }) {
  return (
    <nav aria-label={copy.label} className="self-start rounded-xl border bg-card p-4">
      <p className="px-3 font-semibold">{copy.heading}</p>
      <ol className="mt-2">
        {chapters.map(({ slug, title }) => (
          <li key={slug}>
            <Link
              aria-current={current === slug ? 'page' : undefined}
              href={`/manual/${slug}`}
              className="flex min-h-11 items-center rounded-md px-3 text-muted-foreground hover:bg-muted hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:font-semibold aria-[current=page]:text-(--manual-accent)"
            >
              {title}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  )
}
