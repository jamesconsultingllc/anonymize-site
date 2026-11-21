'use client'

import { useEffect, useState, type ReactNode } from 'react'
import LanguageDetector from 'i18next-browser-languagedetector'
import { createInstance } from 'i18next'
import { I18nextProvider, initReactI18next } from 'react-i18next'
import en from '@/messages/en.json'
import es from '@/messages/es.json'

function preferredLanguage(detected: string | string[] | undefined) {
  const values = Array.isArray(detected) ? detected : [detected]

  return values
    .filter((value): value is string => typeof value === 'string')
    .map((value) => value.toLowerCase().split('-')[0])
    .find((value) => value === 'en' || value === 'es')
}

function createI18n() {
  const instance = createInstance()

  instance.use(LanguageDetector).use(initReactI18next)
  void instance.init({
    resources: {
      en: { translation: en },
      es: { translation: es },
    },
    fallbackLng: 'en',
    supportedLngs: ['en', 'es'],
    load: 'languageOnly',
    lng: 'en',
    initAsync: false,
    interpolation: { escapeValue: false },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: [],
      lookupLocalStorage: 'anonymize-language',
    },
  })

  return instance
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [i18n] = useState(createI18n)

  useEffect(() => {
    const detector = i18n.services.languageDetector
    const language =
      preferredLanguage(detector?.detect(['localStorage'])) ??
      preferredLanguage(detector?.detect(['navigator']))

    if (language === 'en' || language === 'es') {
      void i18n.changeLanguage(language)
    }
  }, [i18n])

  useEffect(() => {
    const updateDocumentLanguage = (language: string) => {
      document.documentElement.lang = language.split('-')[0]
    }

    updateDocumentLanguage(i18n.resolvedLanguage ?? 'en')
    i18n.on('languageChanged', updateDocumentLanguage)
    return () => {
      i18n.off('languageChanged', updateDocumentLanguage)
    }
  }, [i18n])

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
}
