import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Privacy Policy — Anonymize',
  description:
    'Anonymize is a local-only desktop application. Your documents never leave your computer.',
}

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 pt-32 pb-24 space-y-6 text-base/relaxed">
      <h1 className="text-3xl font-semibold tracking-tight">Privacy Policy</h1>
      <p>
        Anonymize is a local-only desktop application. We do not upload, transmit, or
        collect the contents of any document you process. All redaction, OCR, and rule
        evaluation runs entirely on your machine. There is no cloud component.
      </p>
      <h2 className="text-xl font-semibold tracking-tight mt-8">License activation</h2>
      <p>
        When you purchase Anonymize, the activation endpoint receives only the license
        key, a hashed machine identifier, and the application version. We do not receive
        file names, file contents, processing results, or document metadata.
      </p>
      <h2 className="text-xl font-semibold tracking-tight mt-8">Telemetry</h2>
      <p>
        The desktop application does not include analytics or telemetry. Crash reports
        are local-only by default. Optional, anonymous crash reporting can be enabled in
        Settings; when enabled, only stack traces and the application version are
        transmitted.
      </p>
      <h2 className="text-xl font-semibold tracking-tight mt-8">Updates</h2>
      <p>
        The application checks our servers for new releases. The update check transmits
        only the current version and your operating system family. No personally
        identifying information is sent.
      </p>
      <p className="text-sm text-muted-foreground">
        This is a placeholder draft. The final published policy will be reviewed by
        counsel before launch. Questions:{' '}
        <Link href="mailto:hello@anonymize.app">hello@anonymize.app</Link>.
      </p>
    </main>
  )
}
