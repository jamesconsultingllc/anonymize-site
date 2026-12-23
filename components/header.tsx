'use client'

import { useEffect, useState } from 'react'
import { useTheme } from 'next-themes'
import { Moon, Sun } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { HorizontalLockup } from '@/components/logos/HorizontalLockup'
import { RedactedAMark } from '@/components/logos/RedactedAMark'
import { useTranslation } from 'react-i18next'

export function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [mounted, setMounted] = useState(false)
  const { resolvedTheme, setTheme } = useTheme()
  const { t, i18n } = useTranslation()
  const reduceMotion = useReducedMotion()

  const changeLanguage = (language: string) => {
    void i18n.changeLanguage(language).then(() => {
      i18n.services.languageDetector?.cacheUserLanguage(language, ['localStorage'])
    })
  }

  useEffect(() => {
    setMounted(true)
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const isDark = mounted && resolvedTheme === 'dark'

  return (
    <motion.header
      initial={reduceMotion ? false : { y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: reduceMotion ? 0 : 0.3 }}
      className={`fixed top-0 left-0 right-0 z-50 h-24 overflow-hidden transition-colors duration-300 motion-reduce:transition-none ${
        scrolled && !isDark
          ? 'bg-white/90 backdrop-blur-md border-b border-slate-200'
          : 'bg-ink/90 backdrop-blur-md border-b border-white/10'
      }`}
    >
      {/* SSN/code-matrix pattern — header strip only. Decorative; the
          rendered text is fake placeholder data ("████", "XXX-XX-XXXX")
          intended as a visual texture. Hide it from assistive tech so
          screen readers don't recite the SSN-shaped pattern. */}
      {(scrolled ? isDark : true) && (
        <div
          aria-hidden="true"
          role="presentation"
          className="absolute inset-0 overflow-hidden opacity-20 pointer-events-none select-none"
        >
          <div className="absolute inset-0 font-mono text-[10px] text-white/30 leading-tight whitespace-pre">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="whitespace-nowrap">
                {`const data = { name: "████", ssn: "XXX-XX-XXXX", addr: "████" }; // encrypted `.repeat(8)}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="relative mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" aria-label={t('header.home')} className="flex min-h-11 min-w-11 items-center rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal">
          {/* Light logo over the dark/navy header; default (dark) logo only on the scrolled-light header */}
          <RedactedAMark
            variant={scrolled && !isDark ? 'default' : 'light'}
            className="h-9 w-9 min-[400px]:hidden"
          />
          <HorizontalLockup
            variant={scrolled && !isDark ? 'default' : 'light'}
            className="hidden min-[400px]:block [--wordmark-size:1.5rem] sm:[--wordmark-size:1.75rem]"
          />
        </Link>

        <div className="flex items-center gap-1 sm:gap-3">
          <label htmlFor="language-select" className="sr-only">
            {t('header.language')}
          </label>
          <select
            id="language-select"
            value={i18n.resolvedLanguage?.split('-')[0] ?? 'en'}
            onChange={(event) => changeLanguage(event.target.value)}
            className={`h-11 rounded-md border bg-transparent px-2 text-sm ${
              scrolled && !isDark
                ? 'border-ink/20 text-ink'
                : 'border-white/20 text-white'
            }`}
          >
            <option value="en" className="bg-background text-foreground">{t('header.english')}</option>
            <option value="es" className="bg-background text-foreground">{t('header.spanish')}</option>
          </select>
          {mounted && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              aria-label={t('header.toggleTheme')}
              className={`size-11 ${
                scrolled && !isDark
                  ? 'text-ink/70 hover:text-ink hover:bg-ink/5'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
          )}
          <Button
            asChild
            className="rounded-full bg-signal text-ink hover:bg-signal-hover font-semibold text-sm px-3 sm:px-6 h-11"
          >
            <Link href="/manual">{t('header.manual')}</Link>
          </Button>
        </div>
      </div>
    </motion.header>
  )
}
