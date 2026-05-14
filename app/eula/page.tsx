import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'End User License Agreement — Anonymize',
  description: 'License terms for the Anonymize desktop application.',
}

export default function EulaPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 pt-32 pb-24 space-y-6 text-base/relaxed">
      <h1 className="text-3xl font-semibold tracking-tight">End User License Agreement</h1>
      <p>
        This is a placeholder draft. The published EULA will be reviewed by counsel
        before launch. The desktop application is proprietary; the underlying engine is
        Apache-2.0 licensed and lives at{' '}
        <Link href="https://github.com/jamesconsultingllc/anonymize">
          github.com/jamesconsultingllc/anonymize
        </Link>
        .
      </p>
      <h2 className="text-xl font-semibold tracking-tight mt-8">Grant</h2>
      <p>
        We grant you a non-exclusive, non-transferable license to install and use the
        Anonymize desktop application on devices you own or control, subject to the
        terms below.
      </p>
      <h2 className="text-xl font-semibold tracking-tight mt-8">Restrictions</h2>
      <ul className="list-disc pl-6 space-y-2">
        <li>You may not redistribute, sublicense, or sell the desktop application.</li>
        <li>
          You may not reverse engineer, decompile, or disassemble the desktop
          application, except to the extent that applicable law expressly permits.
        </li>
        <li>
          The 3-file trial allows full processing of up to three documents before a
          license key is required.
        </li>
      </ul>
      <h2 className="text-xl font-semibold tracking-tight mt-8">No warranty</h2>
      <p>
        Anonymize is provided &ldquo;as is&rdquo; without warranty of any kind. You are
        responsible for verifying that redactions meet the requirements of your
        jurisdiction, profession, and use case.
      </p>
      <p className="text-sm text-muted-foreground">
        Questions: <Link href="mailto:hello@anonymize.app">hello@anonymize.app</Link>.
      </p>
    </main>
  )
}
