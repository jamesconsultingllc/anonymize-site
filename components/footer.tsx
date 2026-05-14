import { Github, Mail } from 'lucide-react'
import { VerticalLockup } from '@/components/logos/VerticalLockup'

const productLinks = [
  { label: 'How it works', href: '/#how-it-works' },
  { label: 'FAQ', href: '/#faq' },
  { label: 'GitHub', href: 'https://github.com/jamesconsultingllc/anonymize' },
]

const companyLinks = [
  { label: 'Privacy', href: '/privacy' },
  { label: 'EULA', href: '/eula' },
  { label: 'Refund Policy', href: '/refund' },
]

export function Footer() {
  return (
    <footer className="py-16 px-4 sm:px-6 lg:px-8 bg-ink">
      <div className="mx-auto max-w-7xl space-y-12">
        <div className="grid md:grid-cols-4 gap-x-8 gap-y-12">
          <div className="md:col-span-2 flex items-start gap-10">
            <VerticalLockup variant="light" className="shrink-0" />
            <p className="text-sm leading-relaxed max-w-sm text-white/60">
              Anonymize physically removes personal information from PDFs,
              Word docs, and spreadsheets. Everything runs on your machine —
              files never leave your laptop and the redactions can&rsquo;t be
              undone. The engine is open source under Apache-2.0; the desktop
              app is a one-time $19 purchase.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-white">Product</h4>
            <ul className="space-y-2">
              {productLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-white/60 hover:text-white transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-white">Company</h4>
            <ul className="space-y-2">
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-white/60 hover:text-white transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col md:flex-row justify-between items-center gap-4 border-t border-white/10">
          <p className="text-sm text-white/60">
            © 2026 James Consulting LLC. Engine licensed under Apache-2.0.
          </p>

          <div className="flex items-center gap-2">
            <a
              href="https://github.com/jamesconsultingllc/anonymize"
              aria-label="GitHub"
              className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors"
            >
              <Github className="h-5 w-5" />
            </a>
            <a
              href="mailto:hello@anonymize.app"
              aria-label="Email hello@anonymize.app"
              className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors"
            >
              <Mail className="h-5 w-5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
