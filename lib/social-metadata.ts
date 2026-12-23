import type { Metadata } from 'next'

/** Origin of the absolute URLs that link previews show. */
const siteUrl = 'https://anonymizedesktop.com'

const shared = {
  openGraph: { siteName: 'Anonymize', locale: 'en_US', type: 'website' },
  twitter: { card: 'summary_large_image' },
} as const

/** Social fields for pages that don't describe themselves, such as the 404 page. */
export const sharedSocialMetadata: Pick<Metadata, 'openGraph' | 'twitter'> = {
  openGraph: { ...shared.openGraph },
  twitter: { ...shared.twitter },
}

/**
 * A page's own Open Graph and Twitter metadata. Next.js replaces the layout's
 * `openGraph` and `twitter` objects instead of merging them, so this repeats
 * the shared fields.
 */
export function socialMetadata({
  title,
  description,
  path,
}: {
  title: string
  description: string
  path: `/${string}`
}): Pick<Metadata, 'openGraph' | 'twitter'> {
  return {
    openGraph: { ...shared.openGraph, title, description, url: path === '/' ? siteUrl : `${siteUrl}${path}` },
    twitter: { ...shared.twitter, title, description },
  }
}
