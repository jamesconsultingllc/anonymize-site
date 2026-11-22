import type { Metadata } from 'next'
import { ManualIndex } from '@/features/manual/manual-index'

const copy = {
  title: 'Desktop User Manual | Anonymize',
  description: 'Learn how to use the Anonymize Desktop preview.',
}

/** Search metadata for the manual index. */
export const metadata: Metadata = {
  title: copy.title,
  description: copy.description,
}

/** Desktop manual index. */
export default function ManualPage() {
  return <ManualIndex />
}
