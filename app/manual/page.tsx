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
export default function ManualPage() {
  return <ManualIndex />
}
