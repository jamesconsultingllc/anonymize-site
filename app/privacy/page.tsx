import type { Metadata } from 'next'
import { PrivacyContent } from '@/components/privacy-content'
import { socialMetadata } from '@/lib/social-metadata'
import en from '@/messages/en.json'

export const metadata: Metadata = {
  title: en.metadata.privacy.title,
  description: en.metadata.privacy.description,
  ...socialMetadata({
    title: en.metadata.privacy.title,
    description: en.metadata.privacy.description,
    path: '/privacy',
  }),
}

export default function PrivacyPage() {
  return <PrivacyContent />
}
