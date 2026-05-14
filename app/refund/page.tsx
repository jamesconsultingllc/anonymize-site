import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Refund Policy — Anonymize',
  description: 'Refund policy for the Anonymize desktop application.',
}

export default function RefundPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 pt-32 pb-24 space-y-6 text-base/relaxed">
      <h1 className="text-3xl font-semibold tracking-tight">Refund Policy</h1>
      <p>
        We offer a 30-day refund. If Anonymize doesn&rsquo;t do what you expected,
        email us within 30 days of purchase and we&rsquo;ll refund you in full.
      </p>
      <h2 className="text-xl font-semibold tracking-tight mt-8">The 3-file trial</h2>
      <p>
        Before you buy, you can process up to three documents with no watermark, no
        time limit, and no feature restrictions. The trial is the right place to
        verify that Anonymize handles your files the way you need it to.
      </p>
      <h2 className="text-xl font-semibold tracking-tight mt-8">How to request a refund</h2>
      <p>
        Email{' '}
        <Link href="mailto:hello@anonymize.app">hello@anonymize.app</Link> from the
        same address you used at purchase. Include the order ID from your receipt.
        Refunds are processed within five business days.
      </p>
      <p className="text-sm text-muted-foreground">
        This is a placeholder draft. The final policy will be reviewed by counsel before
        launch.
      </p>
    </main>
  )
}
