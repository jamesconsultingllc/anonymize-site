'use client'

import Link from 'next/link'
import { useTranslation } from 'react-i18next'

export function PrivacyContent() {
  const { t } = useTranslation()

  return (
    <article className="mx-auto max-w-3xl px-6 pt-32 pb-24 space-y-6 text-base/relaxed">
      <h1 className="text-3xl font-semibold tracking-tight">{t('privacy.title')}</h1>
      <p>{t('privacy.engine')}</p>
      <h2 className="text-xl font-semibold tracking-tight mt-8">{t('privacy.distributionHeading')}</h2>
      <p>{t('privacy.distribution')}</p>
      <h2 className="text-xl font-semibold tracking-tight mt-8">{t('privacy.telemetryHeading')}</h2>
      <p>{t('privacy.telemetry')}</p>
      <p className="text-sm text-muted-foreground">
        {t('privacy.closing')} {t('privacy.questions')}{' '}
        <Link href="mailto:support@anonymizedesktop.com">support@anonymizedesktop.com</Link>.
      </p>
    </article>
  )
}
