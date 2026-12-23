/** Ordered chapter titles and summaries for the manual, navigation, and metadata. */
export const chapters = [
  {
    slug: 'anonymizing-files',
    title: 'Anonymize files',
    summary: 'Queue supported files, run them through a profile, and review the results.',
  },
  {
    slug: 'profiles',
    title: 'Create and edit profiles',
    summary: 'Choose which identity details the app can match and replace.',
  },
  {
    slug: 'settings',
    title: 'Change settings',
    summary: 'Set output, OCR, provider, and history preferences.',
  },
  {
    slug: 'chat',
    title: 'Chat with an AI provider',
    summary: 'Review profile matches before sending and follow each reply.',
  },
] as const

export type LegacyManualRoute = {
  target: string
  hashTargets?: Readonly<Record<string, string>>
}

export const legacyManualRoutes: Readonly<Record<string, LegacyManualRoute>> = {
  'getting-started': {
    target: '/manual/anonymizing-files#chapter-choose-and-process-files',
  },
  'results-and-history': {
    target: '/manual/anonymizing-files#chapter-review-outputs-and-jobs',
    hashTargets: {
      'chapter-delete-old-jobs-automatically': '/manual/settings#chapter-keep-job-history-and-export-diagnostics',
      'chapter-retry-a-job-or-tidy-history': '/manual/anonymizing-files#chapter-review-outputs-and-jobs',
    },
  },
  troubleshooting: {
    target: '/manual',
    hashTargets: {
      'chapter-privacy-and-current-limitations': '/manual/profiles#chapter-protect-profile-data',
    },
  },
}
