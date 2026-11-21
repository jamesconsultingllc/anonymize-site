import type { Metadata } from 'next'
import { PrivacyContent } from '@/components/privacy-content'
import en from '@/messages/en.json'

export const metadata: Metadata = {
  title: en.metadata.privacy.title,
  description: en.metadata.privacy.description,
}

export default function PrivacyPage() {
  return <PrivacyContent />
}
