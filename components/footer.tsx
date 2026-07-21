import { Github, Mail } from 'lucide-react'
import { VerticalLockup } from '@/components/logos/VerticalLockup'

const productLinks = [
  { label: 'How it works', href: '/#how-it-works' },
  { label: 'FAQ', href: '/#faq' },
  { label: 'GitHub', href: 'https://github.com/jamesconsultingllc/anonymize/tree/develop' },
]

const companyLinks = [
  { label: 'Privacy', href: '/privacy' },
  {
    label: 'Security',
    href: 'https://github.com/jamesconsultingllc/anonymize/blob/develop/SECURITY.md',
  },
  {
    label: 'License',
    href: 'https://github.com/jamesconsultingllc/anonymize/blob/develop/LICENSE',
  },
]

export function Footer() {
  return (
    <footer className="py-16 px-4 sm:px-6 lg:px-8 bg-ink">
      <div className="mx-auto max-w-7xl space-y-12">
        <div className="grid md:grid-cols-4 gap-x-8 gap-y-12">
          <div className="md:col-span-2 flex items-start gap-10">
            <VerticalLockup variant="light" className="shrink-0" />
            <p className="text-sm leading-relaxed max-w-sm text-white/60">
              Anonymize rewrites successfully matched personal information in PDFs
              and supported plain-text files. Document processing runs on your
              machine, but detection is not guaranteed and every output requires
              review. The open-source engine is currently a development preview
              under Apache-2.0, not a production release.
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
              href="https://github.com/jamesconsultingllc/anonymize/tree/develop"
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
