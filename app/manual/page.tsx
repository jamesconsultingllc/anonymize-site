import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { Metadata } from 'next'
import { ManualIndex } from '@/features/manual/manual-index'
import { socialMetadata } from '@/lib/social-metadata'

const copy = {
  title: 'Desktop User Manual | Anonymize',
  description: 'Follow the current Anonymize Desktop preview workflows for files, profiles, settings, and chat.',
}

/** Search and link-preview metadata for the manual index. */
export const metadata: Metadata = {
  title: copy.title,
  description: copy.description,
  ...socialMetadata({ title: copy.title, description: copy.description, path: '/manual' }),
}

/** Desktop manual index. */
export default async function ManualPage() {
  // Site-only text with no Desktop manual page, so a chapter sync does not overwrite it.
  const [english, spanish] = await Promise.all([
    readFile(join(process.cwd(), 'features', 'manual', 'content', 'before-you-share.md'), 'utf8'),
    readFile(join(process.cwd(), 'features', 'manual', 'content', 'es', 'before-you-share.md'), 'utf8'),
  ])

  return <ManualIndex english={english} spanish={spanish} />
}
