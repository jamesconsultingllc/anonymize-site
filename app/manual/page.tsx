import type { Metadata } from 'next'
import { ManualIndex } from '@/features/manual/manual-index'
import { socialMetadata } from '@/lib/social-metadata'

const copy = {
  title: 'Desktop User Manual | Anonymize',
  description: 'Learn how to use the Anonymize Desktop preview.',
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
