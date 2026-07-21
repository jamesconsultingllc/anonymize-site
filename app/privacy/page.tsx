import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Preview Privacy Notes — Anonymize',
  description:
    'Privacy notes for the open-source Anonymize CLI and SDK preview.',
}

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 pt-32 pb-24 space-y-6 text-base/relaxed">
      <h1 className="text-3xl font-semibold tracking-tight">Preview Privacy Notes</h1>
      <p>
        The open-source Anonymize engine performs redaction, OCR, and rule evaluation
        on your machine. The CLI does not include a hosted document-processing service.
        Optional AI detection is restricted to a literal loopback Ollama endpoint.
      </p>
      <h2 className="text-xl font-semibold tracking-tight mt-8">Preview distribution</h2>
      <p>
        Development packages are hosted on GitHub Packages. Normal package-registry
        requests go to GitHub, but document names, contents, redaction results, and
        reverse maps are not sent as part of package restore.
      </p>
      <h2 className="text-xl font-semibold tracking-tight mt-8">Telemetry</h2>
      <p>
        The current CLI has no product analytics or automatic crash-report upload.
        Application hosts that embed the SDK control their own logging and telemetry;
        review the host&rsquo;s policy before processing sensitive data.
      </p>
      <p className="text-sm text-muted-foreground">
        This preview is not a production release or a published desktop product.
        Questions:{' '}
        <Link href="mailto:hello@anonymize.app">hello@anonymize.app</Link>.
      </p>
    </main>
  )
}
